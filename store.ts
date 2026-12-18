import { useEffect, useState } from "react";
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
            persistSession: !native,
            detectSessionInUrl: !native,
            flowType: native ? "implicit" : "pkce",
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
      const { data } = db.auth.onAuthStateChange((_, s) =>
        user(s?.user.id || ""),
      );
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
        if (!data.length) return rows;
      }
    }
    async function write(
      id: string,
      value: Card | string | null,
      k = active,
      insert = false,
    ) {
      const box = seal(k, owner + id, value, random);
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
    function unlock(k: string, create: boolean) {
      return run(async () => {
        k = k.trim().toLowerCase();
        if (!/^[a-f0-9]{64}$/.test(k))
          throw Error("Enter the 64-character vault key");
        const check = (await read()).find((r) => r.id === "check");
        if (check) {
          try {
            if (open(k, owner + "check", check.box) !== "SaveNest")
              throw Error();
          } catch {
            throw Error("Wrong vault key");
          }
        } else if (create) await write("check", "SaveNest", k, true);
        else throw Error("No vault yet. Generate and back up your key first.");
        setKey(owner + ":" + k);
      });
    }
    useEffect(() => {
      if (!active) return;
      let live = true,
        seq = 0;
      async function sync() {
        const n = ++seq;
        try {
          const rows = await read();
          if (live && seq === n)
            list(
              rows
                .filter((r) => r.id !== "check")
                .flatMap((r) => {
                  const c = open(active, owner + r.id, r.box);
                  return c ? [{ ...c, id: r.id }] : [];
                }),
            );
        } catch {
          if (live) say("Sync failed. Check your connection or vault key.");
        }
      }
      void sync();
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
        clearInterval(timer);
        if (ch) void db?.removeChannel(ch);
      };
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
      unlock,
      generate: () => randomHex(random),
      save: (c: Card, id?: string) =>
        write(id || randomHex(random, 16), organize(c), active, !id),
      remove: (id: string) => write(id, null),
      auth: (email: string, password: string, signup: boolean) =>
        run(async () => {
          if (!db) return;
          const input = { email: email.trim(), password };
          const { data, error } = signup
            ? await db.auth.signUp(input)
            : await db.auth.signInWithPassword(input);
          if (error) throw error;
          if (!data.session) say("Check your email to confirm your account.");
        }),
    };
  }
  return { db, useVault };
}
