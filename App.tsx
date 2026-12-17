import "react-native-url-polyfill/auto";
import React, { useState, useEffect } from "react";
import {
  AppState,
  Linking,
  ScrollView,
  Text,
  View,
  TextInput,
  Pressable,
  Image,
  Alert,
  StatusBar,
} from "react-native";
import { getRandomBytes } from "expo-crypto";
import * as Browser from "expo-web-browser";
import * as Picker from "expo-document-picker";
import * as FS from "expo-file-system/legacy";
import Storage from "@react-native-async-storage/async-storage";
import Ads, {
  BannerAd,
  BannerAdSize,
  TestIds,
  AdsConsent,
} from "react-native-google-mobile-ads";
import { setup } from "./store";
import { blank } from "./vault";
const { db, useVault } = setup(
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
    "https://yklfpsxglsabkqtzpdso.supabase.co",
  process.env.EXPO_PUBLIC_SUPABASE_KEY ??
    "sb_publishable_53boFG2oOXplZNe8njluHg_gzTx-nEz",
  getRandomBytes,
  Storage,
  true,
);
const redirectTo = "savenest://auth";
export default function App() {
  const v = useVault(),
    [dark, theme] = useState(false),
    [email, E] = useState(""),
    [pw, P] = useState(""),
    [k, K] = useState(""),
    [fresh, F] = useState(false),
    [q, Q] = useState(""),
    [section, S] = useState(""),
    [draft, D] = useState(blank),
    [edit, M] = useState<string | null>(null),
    [ads, A] = useState(false),
    [images, I] = useState(false);
  const ink = dark ? "#edf4ff" : "#102955",
    paper = dark ? "#162943" : "#fff",
    bg = dark ? "#081629" : "#f0f6ff",
    blue = dark ? "#92bdff" : "#1558df";
  function reset() {
    K("");
    F(false);
    P("");
    M(null);
    D(blank);
    Q("");
    S("");
    I(false);
  }
  function lock() {
    reset();
    v.lock();
  }
  useEffect(() => {
    Storage.getItem("theme").then((s) => theme(s === "dark"));
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") db?.auth.startAutoRefresh();
      else db?.auth.stopAutoRefresh();
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (v.active) {
      reset();
      AdsConsent.gatherConsent()
        .then((c) => {
          if (c.canRequestAds)
            Ads()
              .initialize()
              .then(() => A(true));
        })
        .catch(() => A(false));
    }
  }, [v.active]);
  const btn = (label: string, action: () => void, primary = false) => (
    <Pressable
      key={label}
      disabled={v.busy}
      onPress={action}
      style={{
        padding: 11,
        borderRadius: 13,
        backgroundColor: primary ? "#1558df" : paper,
        opacity: v.busy ? 0.6 : 1,
      }}
    >
      <Text
        style={{
          color: primary ? "white" : blue,
          textAlign: "center",
          fontWeight: "700",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
  const field = (
    label: string,
    value: string,
    set: (s: string) => void,
    secret = false,
  ) => (
    <TextInput
      key={label}
      value={value}
      onChangeText={set}
      placeholder={label}
      accessibilityLabel={label}
      placeholderTextColor="#7a8ba5"
      secureTextEntry={secret}
      autoCapitalize="none"
      autoCorrect={false}
      multiline={label === "Notes"}
      style={{
        backgroundColor: paper,
        color: ink,
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#819bbc55",
      }}
    />
  );
  const heading = (s: string) => (
    <Text style={{ color: ink, fontSize: 26, fontWeight: "800" }}>{s}</Text>
  );
  const row = {
    flexDirection: "row" as const,
    gap: 8,
    flexWrap: "wrap" as const,
  };
  const cards = v.cards.filter(
    (c) =>
      (!section || c.section === section) &&
      [c.title, c.notes, c.tags, c.url]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <ScrollView
      style={{ backgroundColor: bg }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 58,
        paddingBottom: 80,
        gap: 14,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <View
        style={{
          ...row,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 23, fontWeight: "900", color: blue }}>
          ◆ SaveNest
        </Text>
        {btn(dark ? "Light" : "Dark", () => {
          theme(!dark);
          void Storage.setItem("theme", dark ? "light" : "dark");
        })}
      </View>
      <Text style={{ color: ink }}>
        {db ? "Cloud vault" : "Device only • no cloud sync"}
      </Text>
      {v.msg && <Text style={{ color: ink }}>{v.msg}</Text>}
      {!v.owner ? (
        <>
          {heading("Your personal library")}
          {field("Email", email, E)}
          {field("Password", pw, P, true)}
          {btn("Sign in", () => v.auth(email, pw, false), true)}
          {btn("Create account", () => v.auth(email, pw, true))}
          {btn("Continue with Google", () =>
            v.run(async () => {
              if (!db) return;
              const { data, error } = await db.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo, skipBrowserRedirect: true },
              });
              if (error) throw error;
              const res = await Browser.openAuthSessionAsync(
                data.url,
                redirectTo,
              );
              if (res.type === "success") {
                const code = new URL(res.url).searchParams.get("code");
                if (!code) throw Error("Missing sign-in code");
                const result = await db.auth.exchangeCodeForSession(code);
                if (result.error) throw result.error;
              }
            }),
          )}
        </>
      ) : !v.active ? (
        <>
          {heading("Unlock your vault")}
          <Text style={{ color: ink }}>
            Use the same key on every device. Keep a copy in your password
            manager. Lost keys cannot be recovered.
          </Text>
          {fresh ? (
            <Text selectable style={{ color: blue, fontSize: 18 }}>
              {k}
            </Text>
          ) : (
            field("Vault key", k, K, true)
          )}
          {btn(
            fresh ? "I saved my key • create vault" : "Unlock",
            () => v.unlock(k, fresh),
            true,
          )}
          {btn(fresh ? "Use existing key" : "Generate new vault key", () => {
            K(fresh ? "" : v.generate());
            F(!fresh);
          })}
          {db &&
            btn("Sign out", () => {
              lock();
              void db.auth.signOut();
            })}
        </>
      ) : edit !== null ? (
        <>
          {heading(edit ? "Edit item" : "New item")}
          {(
            ["url", "title", "section", "notes", "tags", "preview"] as const
          ).map((x, i) =>
            field(
              [
                "Link",
                "Title",
                "Section • automatic if empty",
                "Notes",
                "Tags",
                "Preview image URL",
              ][i],
              draft[x],
              (s) => D({ ...draft, [x]: s }),
            ),
          )}
          {btn(draft.name || "Attach file • up to 400 KB", () =>
            v.run(async () => {
              const r = await Picker.getDocumentAsync();
              if (r.canceled) return;
              const a = r.assets[0];
              if (!a.size || a.size > 400000)
                throw Error("Choose a file up to 400 KB");
              D({
                ...draft,
                name: a.name,
                file: await FS.readAsStringAsync(a.uri, {
                  encoding: FS.EncodingType.Base64,
                }),
              });
            }),
          )}
          {btn(
            "Save securely",
            () =>
              v.run(async () => {
                await v.save(draft, edit || undefined);
                M(null);
                D(blank);
                Q("");
                S("");
              }),
            true,
          )}
          {btn("Cancel", () => {
            M(null);
            D(blank);
          })}
        </>
      ) : (
        <>
          {heading("My library")}
          <View style={row}>
            {btn("+ Save item", () => M(""), true)}
            {btn("Lock", lock)}
            {btn(images ? "Hide images" : "Load remote images", () =>
              I(!images),
            )}
          </View>
          {field("Search your library", q, Q)}
          <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
            {["", ...new Set(v.cards.map((c) => c.section))].map((x) =>
              btn(x || "All", () => S(x), x === section),
            )}
          </ScrollView>
          {!cards.length && (
            <Text style={{ color: ink }}>
              No items here. Save a link, video or note.
            </Text>
          )}
          {cards.map((c, i) => (
            <React.Fragment key={c.id}>
              <View
                style={{
                  backgroundColor: paper,
                  padding: 18,
                  borderRadius: 18,
                  gap: 9,
                }}
              >
                {images && !!c.preview && (
                  <Image
                    source={{ uri: c.preview }}
                    style={{ height: 156, borderRadius: 10 }}
                  />
                )}
                <Text style={{ color: blue, fontWeight: "700" }}>
                  {c.section} {c.tags}
                </Text>
                <Text style={{ color: ink, fontWeight: "700", fontSize: 19 }}>
                  {c.title}
                </Text>
                {!!c.notes && (
                  <Text selectable style={{ color: ink }}>
                    {c.notes}
                  </Text>
                )}
                {!!c.url && (
                  <Text
                    selectable
                    style={{ color: blue }}
                    onPress={() => Linking.openURL(c.url)}
                  >
                    {c.url}
                  </Text>
                )}
                {!!c.file &&
                  btn("Export " + c.name, () =>
                    v.run(async () => {
                      const access =
                        await FS.StorageAccessFramework.requestDirectoryPermissionsAsync();
                      if (access.granted) {
                        const uri =
                          await FS.StorageAccessFramework.createFileAsync(
                            access.directoryUri,
                            c.name || "file",
                            "application/octet-stream",
                          );
                        await FS.writeAsStringAsync(uri, c.file!, {
                          encoding: FS.EncodingType.Base64,
                        });
                      }
                    }),
                  )}
                <View style={row}>
                  {btn("Edit", () => {
                    D(c);
                    M(c.id);
                  })}
                  {btn("Delete", () =>
                    Alert.alert("Delete this item?", c.title, [
                      { text: "Cancel" },
                      {
                        text: "Delete",
                        onPress: () => void v.run(() => v.remove(c.id)),
                      },
                    ]),
                  )}
                </View>
              </View>
              {ads && (i + 1) % 5 === 0 && i + 1 < cards.length && (
                <BannerAd
                  unitId={process.env.EXPO_PUBLIC_BANNER_ID || TestIds.BANNER}
                  size={BannerAdSize.BANNER}
                  requestOptions={{ requestNonPersonalizedAdsOnly: true }}
                />
              )}
            </React.Fragment>
          ))}
        </>
      )}
    </ScrollView>
  );
}
