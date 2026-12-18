import { scryptAsync } from "@noble/hashes/scrypt";
import { bytesToHex } from "@noble/hashes/utils";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Card, open, seal, randomHex, organize } from "./vault";
type Row = { id: string; box: string };
type Storage = {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
};
export function setup(
  url: string | undefined,
  pub: string | undefined,
  random: (n: number) => Uint8Array,
  storage: Storage,
  native = false,
) {
  const db =
    url && pub
      ? createClient(url, pub, {
          auth: {
            persistSession: false,
            detectSessionInUrl: false,
            flowType: "implicit",
          },
        })
      : null;
  function useVault() {
    const [owner, user] = useState(db ? "" : "local"),
      [key, setKey] = useState(""),
      [cards, list] = useState<(Card & { id: string })[]>([]),
      [msg, say] = useState(""),
      [busy, set] = useState(false),
      [refresh, reload] = useState(0);
    useEffect(() => {
      if (!db) return;
      const { data } = db.auth.onAuthStateChange((_, s) => {
        if (!s) {
          list([]);
          setKey("");
        }
        user(s?.user.id || "");
      });
      return () => data.subscription.unsubscribe();
    }, []);
    const active =
      key.startsWith(owner + ":") && !!owner ? key.split(":")[1] : "";
    async function read() {
      if (!db)
        return JSON.parse((await storage.getItem("nest1")) || "[]") as Row[];
      const rows: Row[] = [];
      for (;;) {
        const { data, error } = await db
          .from("savenest")
          .select("id,box")
          .eq("owner", owner)
          .order("created_at", { ascending: false })
          .order("id")
          .range(rows.length, rows.length + 49);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 50) return rows;
      }
    }
    async function write(
      id: string,
      value: Card | string | null,
      k = active,
      insert = false,
    ) {
      if (!k || !owner) throw Error("Please sign in again.");
      const box = "sn2:" + seal(k, owner + id, value, random);
      if (!db) {
        const rows = await read();
        if (insert && rows.some((r) => r.id === id))
          throw Error("Already exists");
        await storage.setItem(
          "nest1",
          JSON.stringify([{ id, box }, ...rows.filter((r) => r.id !== id)]),
        );
      } else {
        const q = db.from("savenest");
        const { error } = insert
          ? await q.insert({ id, box, owner })
          : await q
              .update({ box })
              .eq("id", id)
              .eq("owner", owner)
              .select("id")
              .single();
        if (error) throw error;
      }
      reload((x) => x + 1);
    }
    async function run(fn: () => Promise<void>) {
      if (busy) return;
      set(true);
      say("");
      try {
        await fn();
      } catch (e) {
        say((e as Error).message || "Operation failed");
      } finally {
        set(false);
      }
    }
    function lock() {
      list([]);
      setKey("");
      say("");
    }
    const syncNow = useRef<(() => Promise<void>) | null>(null);
    useEffect(() => {
      if (!active) return;
      let live = true,
        seq = 0;
      async function sync() {
        const n = ++seq;
        try {
          const rows = await read();
          if (live && seq === n) {
            if (rows.some((r) => r.id !== "check" && !r.box.startsWith("sn2:")))
              say(
                "Older encrypted saves are preserved separately. Use the separate recovery tool to import them.",
              );
            list(
              rows
                .filter((r) => r.box.startsWith("sn2:"))
                .flatMap((r) => {
                  const c = open(active, owner + r.id, r.box.slice(4));
                  return c ? [{ ...c, id: r.id }] : [];
                }),
            );
          }
        } catch {
          if (live)
            say("Sync failed. Check your connection and sign in again.");
        }
      }
      syncNow.current = sync;
      const ch = db
        ?.channel("nest-" + owner)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "savenest",
            filter: "owner=eq." + owner,
          },
          sync,
        )
        .subscribe((s) => {
          if (s === "SUBSCRIBED") void sync();
        });
      const timer = setInterval(sync, 60000);
      return () => {
        live = false;
        syncNow.current = null;
        clearInterval(timer);
        if (ch) void db?.removeChannel(ch);
      };
    }, [owner, active]);
    // Refresh after local writes without disconnecting the realtime channel.
    useEffect(() => {
      void syncNow.current?.();
    }, [owner, active, refresh]);
    return {
      owner,
      active: !!active,
      cards: active ? cards : [],
      msg,
      busy,
      run,
      say,
      lock,
      save: (c: Card, id?: string) =>
        write(id || randomHex(random, 16), organize(c), active, !id),
      remove: (id: string) => write(id, null),
      auth: (
        email: string,
        password: string,
        signup: boolean,
        verifiedNext?: () => void,
      ) =>
        run(async () => {
          if (!db) throw Error("Service unavailable");
          const input = { email: email.trim(), password };
          const { data, error } = signup
            ? await db.auth.signUp(input)
            : await db.auth.signInWithPassword(input);
          if (error) throw error;
          if (!data.session) {
            verifiedNext?.();
            say("Check your email to confirm your account, then sign in.");
            return;
          }
          const uid = data.session.user.id;
          const secret = bytesToHex(
            await scryptAsync(password, "SaveNest:v2:" + uid, {
              N: 16384,
              r: 8,
              p: 1,
              dkLen: 32,
              asyncTick: 10,
            }),
          );
          const sample = await db
            .from("savenest")
            .select("id,box")
            .eq("owner", uid)
            .like("box", "sn2:%")
            .limit(1);
          if (sample.error) throw sample.error;
          const row = sample.data[0];
          if (row) {
            try {
              open(secret, uid + row.id, row.box.slice(4));
            } catch {
              throw Error(
                "This password cannot open previous saves. Your data hasn't been changed.",
              );
            }
          }
          list([]);
          setKey(uid + ":" + secret);
        }),
    };
  }
  return { db, useVault };
}
