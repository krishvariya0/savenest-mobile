import "react-native-url-polyfill/auto";
import {
  ImageBackground,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import {
  Library,
  ChevronRight,
  Sun,
  Moon,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  Mail,
  KeyRound,
  Copy,
  Folder,
  Bookmark,
  Plus,
  Search,
  ArrowUpRight,
  Paperclip,
  FileText,
  Play,
  Link2,
  Pencil,
  Trash2,
  Check,
  X,
  Eye,
  EyeOff,
  Settings2,
  ChevronLeft,
  LogOut,
  Image as Pic,
} from "lucide-react-native";
import { useFonts } from "expo-font";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { mark, lake } from "./art";
import { closeAccount } from "./account";
import * as Clip from "expo-clipboard";
import React, { useState, useEffect } from "react";
import {
  BackHandler,
  Keyboard,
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
import * as Picker from "expo-document-picker";
import * as FS from "expo-file-system/legacy";
import Storage from "@react-native-async-storage/async-storage";
import { LibraryBanner, prepareAds, isExpoGo } from "./AdsGate";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { backAction, type Page, type Screen } from "./navigation";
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
export default function App() {
  return (
    <SafeAreaProvider>
      <SaveNest />
    </SafeAreaProvider>
  );
}
function SaveNest() {
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState<Page>("Library");
  const [keyboard, keyboardVisible] = useState(false);
  useEffect(() => {
    const start = Keyboard.addListener("keyboardDidShow", () =>
      keyboardVisible(true),
    );
    const end = Keyboard.addListener("keyboardDidHide", () =>
      keyboardVisible(false),
    );
    return () => {
      start.remove();
      end.remove();
    };
  }, []);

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
    setPage("Library");
    H(false);
    U(false);
    B(false);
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
    let mounted = true;
    A(false);
    if (v.active) {
      reset();
      void prepareAds()
        .then((ok) => {
          if (mounted) A(ok);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [v.active]);
  const [signup, U] = useState(false),
    [settings, T] = useState(false),
    [show, H] = useState(false),
    [deleting, Z] = useState(false),
    [confirm, C] = useState(""),
    [copied, B] = useState(false);
  const [loaded, fontError] = useFonts({
    Medium: Manrope_500Medium,
    Bold: Manrope_700Bold,
    Strong: Manrope_800ExtraBold,
  });
  const { width } = useWindowDimensions();
  const muted = dark ? "#aabdda" : "#586a87",
    line = dark ? "#2a405c" : "#dbe4ef",
    accent = "#1659ed",
    tint = dark ? "#203858" : "#eaf1ff";
  const row = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
  };
  const panel = {
    backgroundColor: paper,
    borderWidth: 1,
    borderColor: line,
    borderRadius: 23,
    padding: 18,
    gap: 13,
  };
  const txt = (size = 15, color = ink, fontFamily = "Medium") => ({
    fontSize: size,
    color,
    fontFamily: loaded ? fontFamily : undefined,
    letterSpacing: size >= 22 ? -0.8 : 0,
  });
  const ico = (Icon: typeof Sun, color = blue, size = 19) => (
    <Icon color={color} size={size} strokeWidth={1.9} />
  );
  const icon = (
    label: string,
    Icon: typeof Sun,
    action: () => void,
    color = ink,
  ) => (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={v.busy}
      onPress={action}
      style={({ pressed }) => ({
        ...row,
        justifyContent: "center",
        borderColor: line,
        borderWidth: 1,
        width: 42,
        height: 42,
        borderRadius: 15,
        backgroundColor: paper,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {ico(Icon, color)}
    </Pressable>
  );
  const btn = (
    title: string,
    action: () => void,
    primary = false,
    Icon?: typeof Sun,
    danger = false,
  ) => (
    <Pressable
      key={title}
      accessibilityRole="button"
      disabled={v.busy}
      onPress={action}
      style={({ pressed }) => ({
        ...row,
        justifyContent: "center",
        backgroundColor: danger ? "#b62f47" : primary ? accent : tint,
        borderRadius: 15,
        paddingHorizontal: 17,
        minHeight: 51,
        opacity: pressed || v.busy ? 0.65 : 1,
      })}
    >
      <Text style={txt(15, primary || danger ? "white" : blue, "Bold")}>
        {title}
      </Text>
      {Icon && ico(Icon, primary || danger ? "white" : blue, 18)}
    </Pressable>
  );
  const field = (
    label: string,
    value: string,
    set: (s: string) => void,
    secret = false,
    placeholder = label,
    Icon?: typeof Sun,
  ) => (
    <View key={label} style={{ gap: 7 }}>
      {label !== "Search" && <Text style={txt(13, ink, "Bold")}>{label}</Text>}
      <View
        style={{
          ...row,
          paddingHorizontal: 14,
          borderRadius: 15,
          backgroundColor: paper,
          borderColor: line,
          borderWidth: 1,
        }}
      >
        {Icon && ico(Icon, muted, 18)}
        <TextInput
          autoFocus={label === "Search" && page === "Search"}
          value={value}
          onChangeText={set}
          accessibilityLabel={label}
          secureTextEntry={secret && !show}
          autoCorrect={false}
          autoCapitalize="none"
          keyboardType={label === "Email address" ? "email-address" : "default"}
          placeholder={placeholder}
          placeholderTextColor={muted}
          multiline={label === "Notes"}
          style={{
            ...txt(),
            flex: 1,
            minHeight: label === "Notes" ? 85 : 51,
            paddingVertical: 12,
          }}
        />
        {secret && (
          <Pressable
            accessibilityLabel="Show or hide password"
            hitSlop={9}
            onPress={() => H(!show)}
          >
            {ico(show ? EyeOff : Eye, muted)}
          </Pressable>
        )}
      </View>
    </View>
  );
  const title = (s: string) => <Text style={txt(28, ink, "Strong")}>{s}</Text>;
  const toggle = () => {
    theme(!dark);
    void Storage.setItem("theme", dark ? "light" : "dark");
  };
  const sections = Array.from(new Set(v.cards.map((c) => c.section)));
  const cards = v.cards.filter(
    (c) =>
      (!section || c.section === section) &&
      [c.title, c.notes, c.tags, c.url]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const draftMode = v.active && edit !== null;
  const privacy = () =>
    Linking.openURL("https://savenest-krishvariya.vercel.app/privacy");
  const back = () => {
    T(false);
    Z(false);
    C("");
    H(false);
    v.say("");
  };
  const cancelEdit = () => {
    const discard = () => {
      M(null);
      D(blank);
      v.say("");
    };
    const initial = edit ? v.cards.find((item) => item.id === edit) : blank;
    if (
      initial &&
      Object.keys(draft).every(
        (key) =>
          draft[key as keyof typeof draft] ===
          initial[key as keyof typeof draft],
      )
    )
      discard();
    else
      Alert.alert("Discard changes?", "Your unsaved changes will be lost.", [
        { text: "Keep editing", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: discard },
      ]);
  };
  const navigate = (target: Screen) => {
    Keyboard.dismiss();
    back();
    if (target === "Settings") {
      T(true);
      return;
    }
    if (target === "Add") {
      D({ ...blank, section });
      M("");
      return;
    }
    Q("");
    S("");
    setPage(target);
  };
  const goBack = () => {
    const action = backAction({
      busy: v.busy,
      active: v.active,
      owner: !!v.owner,
      settings,
      deleting,
      editing: draftMode,
      page,
      signup,
      fresh,
      query: q,
      section,
    });
    switch (action) {
      case "exit":
        return false;
      case "wait":
        return true;
      case "close-settings":
        back();
        break;
      case "cancel-delete":
        Z(false);
        C("");
        H(false);
        v.say("");
        break;
      case "sign-in":
        U(false);
        P("");
        H(false);
        v.say("");
        break;
      case "existing-key":
        K("");
        F(false);
        B(false);
        v.say("");
        break;
      case "cancel-edit":
        cancelEdit();
        break;
      case "clear-search":
        Q("");
        break;
      case "clear-section":
        S("");
        break;
      case "home":
        navigate("Library");
        break;
      case "lock":
        lock();
        break;
    }
    return true;
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", goBack);
    return () => sub.remove();
  });
  const tabs = [
    ["Library", Library],
    ["Collections", Folder],
    ["Add", Plus],
    ["Search", Search],
    ["Settings", Settings2],
  ] as const;
  const current = settings ? "Settings" : page;
  const top = (
    <View style={{ ...row, justifyContent: "space-between" }}>
      <View style={row}>
        <Image source={{ uri: mark }} style={{ width: 37, height: 37 }} />
        <Text style={txt(22, ink, "Strong")}>SaveNest</Text>
      </View>
      <View style={row}>
        {icon("Switch theme", dark ? Sun : Moon, toggle)}
        {v.active &&
          !settings &&
          !draftMode &&
          icon("Lock vault", LockKeyhole, lock)}
        {!!v.owner &&
          (!v.active || settings) &&
          icon(
            settings ? "Close settings" : "Settings",
            settings ? X : Settings2,
            () => (settings ? back() : T(true)),
          )}
      </View>
    </View>
  );
  const cover = !v.active && !settings;
  if (!loaded && !fontError) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: cover ? paper : bg }}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <ScrollView
        key={
          settings
            ? "settings"
            : !v.owner
              ? "login"
              : !v.active
                ? "key"
                : draftMode
                  ? "edit"
                  : page + section
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: "100%",
          maxWidth: 650,
          alignSelf: "center",
          paddingBottom: insets.bottom + 30,
        }}
      >
        {cover ? (
          <ImageBackground
            source={{ uri: lake }}
            imageStyle={{ opacity: dark ? 0.66 : 1 }}
            style={{
              height: Math.min(325, width * 0.73),
              paddingTop: insets.top + 17,
              paddingHorizontal: 23,
              backgroundColor: "#082151",
            }}
            resizeMode="cover"
          >
            {top}
          </ImageBackground>
        ) : (
          <View style={{ paddingHorizontal: 21, paddingTop: insets.top + 17 }}>
            {top}
          </View>
        )}
        <View
          style={{
            padding: 22,
            paddingTop: cover ? 30 : 24,
            gap: 17,
            backgroundColor: cover ? paper : bg,
            borderTopLeftRadius: cover ? 30 : 0,
            borderTopRightRadius: cover ? 30 : 0,
            marginTop: cover ? -28 : 0,
          }}
        >
          {!!v.msg && (
            <Text
              accessibilityLiveRegion="polite"
              style={{
                ...txt(14, ink),
                padding: 14,
                backgroundColor: tint,
                borderRadius: 14,
              }}
            >
              {v.msg}
            </Text>
          )}
          {settings && v.owner ? (
            <>
              <View style={row}>
                {icon("Back", ChevronLeft, goBack)}
                {title("Settings")}
              </View>
              {isExpoGo && (
                <Text style={txt(13, muted)}>
                  Expo Go preview · Ads disabled
                </Text>
              )}
              <View style={panel}>
                <Text style={txt(17, ink, "Bold")}>Privacy & account</Text>
                {v.active &&
                  btn(
                    "Lock vault",
                    () => {
                      back();
                      lock();
                    },
                    false,
                    LockKeyhole,
                  )}
                {v.active &&
                  btn(
                    images ? "Hide remote previews" : "Show remote previews",
                    () => I(!images),
                    false,
                    Pic,
                  )}
                <Text style={txt(13, muted)}>
                  Remote previews contact image hosts. Your vault key stays on
                  your device.
                </Text>
                {btn("Privacy policy", privacy, false, ArrowUpRight)}
                {btn(
                  "Sign out",
                  () => {
                    back();
                    lock();
                    void db?.auth.signOut();
                  },
                  false,
                  LogOut,
                )}
              </View>
              {deleting ? (
                <View style={panel}>
                  <Text style={txt(16, ink, "Bold")}>
                    Permanently delete your account?
                  </Text>
                  <Text style={txt(14, muted)}>
                    Your encrypted library will be removed from all devices.
                    This cannot be undone.
                  </Text>
                  {field("Confirm password", confirm, C, true)}
                  {btn(
                    "Delete permanently",
                    () =>
                      Alert.alert(
                        "Delete your account?",
                        "All saved items will be lost.",
                        [
                          { text: "Cancel" },
                          {
                            text: "Delete",
                            style: "destructive",
                            onPress: () =>
                              void v.run(async () => {
                                await closeAccount(db, confirm);
                                back();
                                lock();
                              }),
                          },
                        ],
                      ),
                    false,
                    Trash2,
                    true,
                  )}
                  {btn("Cancel", back)}
                </View>
              ) : (
                <Pressable onPress={() => Z(true)}>
                  <Text style={txt(14, dark ? "#ff97aa" : "#b62f47", "Bold")}>
                    Delete account
                  </Text>
                </Pressable>
              )}
            </>
          ) : !v.owner ? (
            <>
              <View style={{ gap: 6 }}>
                {title(signup ? "Create an account" : "Welcome back")}
                <Text style={txt(15, muted)}>
                  {signup
                    ? "Start a private library for your links, files and ideas."
                    : "Sign in to your personal library."}
                </Text>
              </View>
              {field("Email address", email, E, false, "you@example.com", Mail)}
              {field(
                "Password",
                pw,
                P,
                true,
                signup ? "Choose a password" : "Enter your password",
                LockKeyhole,
              )}
              {btn(
                v.busy ? "Please wait…" : signup ? "Create account" : "Sign in",
                () => {
                  H(false);
                  void v.auth(email, pw, signup);
                },
                true,
                ArrowRight,
              )}
              <Pressable
                onPress={() => {
                  U(!signup);
                  v.say("");
                  H(false);
                }}
              >
                <Text style={{ ...txt(14, muted), textAlign: "center" }}>
                  {signup ? "Already a member? " : "New to SaveNest? "}
                  <Text style={txt(14, blue, "Bold")}>
                    {signup ? "Sign in" : "Create account"}
                  </Text>
                </Text>
              </Pressable>
              <Pressable
                onPress={privacy}
                style={{ ...row, justifyContent: "center", marginTop: 10 }}
              >
                {ico(ShieldCheck, muted, 16)}
                <Text style={txt(12, muted)}>
                  Encrypted library · Privacy policy
                </Text>
              </Pressable>
            </>
          ) : !v.active ? (
            <>
              {title(fresh ? "Keep your key safe" : "Unlock your vault")}
              <Text style={txt(15, muted)}>
                Use one key on all your devices. Save it in a password manager.
                A lost key cannot be recovered.
              </Text>
              {fresh ? (
                <View style={panel}>
                  <Text selectable style={txt(15)}>
                    {k}
                  </Text>
                  {btn(
                    copied ? "Copied" : "Copy key",
                    async () => {
                      await Clip.setStringAsync(k);
                      B(true);
                    },
                    false,
                    copied ? Check : Copy,
                  )}
                </View>
              ) : (
                field(
                  "Vault key",
                  k,
                  K,
                  true,
                  "Paste your 64-character key",
                  KeyRound,
                )
              )}
              {btn(
                fresh ? "I saved my key • Create vault" : "Unlock vault",
                () => {
                  H(false);
                  void v.unlock(k, fresh);
                },
                true,
                ArrowRight,
              )}
              {btn(fresh ? "Use existing key" : "Create a new vault", () => {
                K(fresh ? "" : v.generate());
                F(!fresh);
                B(false);
                v.say("");
              })}
            </>
          ) : edit !== null ? (
            <>
              <View style={row}>
                {icon("Back", ChevronLeft, goBack)}
                {title(edit ? "Edit item" : "New item")}
              </View>
              {(
                ["url", "title", "section", "notes", "tags", "preview"] as const
              ).map((x, i) =>
                field(
                  ["Link", "Title", "Collection", "Notes", "Tags", "Image URL"][
                    i
                  ],
                  draft[x],
                  (s) => D({ ...draft, [x]: s }),
                  false,
                  [
                    "https://",
                    "Give it a name",
                    "Auto-detect from link",
                    "Add a thought…",
                    "Design, research",
                    "Optional thumbnail",
                  ][i],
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
                "Save to library",
                () =>
                  v.run(async () => {
                    await v.save(draft, edit || undefined);
                    setPage("Library");
                    M(null);
                    D(blank);
                    Q("");
                    S("");
                  }),
                true,
                Bookmark,
              )}
            </>
          ) : page === "Collections" && !section ? (
            <>
              {title("Collections")}
              <Text style={txt(14, muted)}>
                Browse by collection or add an item to start a new one.
              </Text>
              {!sections.length &&
                btn("Save your first item", () => navigate("Add"), true, Plus)}
              {sections.map((name) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  onPress={() => {
                    S(name);
                    Q("");
                  }}
                  style={({ pressed }) => ({
                    ...panel,
                    ...row,
                    opacity: pressed ? 0.65 : 1,
                  })}
                >
                  <View
                    style={{
                      backgroundColor: tint,
                      padding: 13,
                      borderRadius: 14,
                    }}
                  >
                    {ico(Folder)}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={txt(17, ink, "Strong")}>
                      {name}
                    </Text>
                    <Text style={txt(13, muted)}>
                      {v.cards.filter((c) => c.section === name).length} saved
                    </Text>
                  </View>
                  {ico(ChevronRight, muted)}
                </Pressable>
              ))}
            </>
          ) : (
            <>
              <View style={{ ...row, justifyContent: "space-between" }}>
                {page === "Collections" &&
                  icon("Back to collections", ChevronLeft, () => {
                    S("");
                    Q("");
                  })}
                <View style={{ flex: 1 }}>
                  {title(
                    page === "Search"
                      ? "Search"
                      : page === "Collections"
                        ? section
                        : "My library",
                  )}
                  <Text style={txt(13, muted)}>
                    {v.cards.length} items · {sections.length} collections
                  </Text>
                </View>
                {page === "Library" &&
                  btn("Save", () => navigate("Add"), true, Plus)}
              </View>
              {field("Search", q, Q, false, "Search your library", Search)}
              {page !== "Collections" && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {["", ...sections].map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => S(s)}
                      style={{
                        ...row,
                        backgroundColor: s === section ? accent : paper,
                        borderRadius: 20,
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                      }}
                    >
                      {ico(
                        s ? Folder : Bookmark,
                        s === section ? "white" : muted,
                        16,
                      )}
                      <Text
                        style={txt(13, s === section ? "white" : ink, "Bold")}
                      >
                        {s || "All items"}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
              {!cards.length && (
                <View style={{ ...panel, padding: 0, overflow: "hidden" }}>
                  <Image
                    source={{ uri: lake }}
                    style={{ width: "100%", height: 152 }}
                  />
                  <View style={{ gap: 12, padding: 20, paddingTop: 5 }}>
                    <Text style={txt(21, ink, "Strong")}>
                      {v.cards.length ? "No matches" : "Make this space yours"}
                    </Text>
                    <Text style={txt(15, muted)}>
                      {v.cards.length
                        ? "Try a different search or collection."
                        : "Save a video, a useful link or a quick note. We’ll sort it into a collection."}
                    </Text>
                    {btn(
                      v.cards.length ? "Clear filters" : "Save your first item",
                      () => {
                        if (v.cards.length) {
                          Q("");
                          S("");
                        } else navigate("Add");
                      },
                      true,
                      Plus,
                    )}
                  </View>
                </View>
              )}
              {cards.map((c, i) => (
                <React.Fragment key={c.id}>
                  <View style={panel}>
                    {images && !!c.preview && (
                      <Image
                        source={{ uri: c.preview }}
                        style={{ height: 156, borderRadius: 14 }}
                      />
                    )}
                    <View style={row}>
                      <View
                        style={{
                          backgroundColor: tint,
                          padding: 12,
                          borderRadius: 14,
                        }}
                      >
                        {ico(
                          c.file
                            ? Paperclip
                            : c.section === "Videos"
                              ? Play
                              : c.url
                                ? Link2
                                : FileText,
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={txt(12, blue, "Bold")}>{c.section}</Text>
                        <Text style={txt(18, ink, "Strong")}>{c.title}</Text>
                      </View>
                      {!!c.url &&
                        icon(
                          "Open link",
                          ArrowUpRight,
                          () => void Linking.openURL(c.url),
                          blue,
                        )}
                    </View>
                    {!!c.notes && (
                      <Text selectable style={txt(15, ink)}>
                        {c.notes}
                      </Text>
                    )}
                    {!!c.url && (
                      <Text
                        selectable
                        numberOfLines={1}
                        style={txt(14, blue)}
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
                    <View
                      style={{
                        ...row,
                        borderTopWidth: 1,
                        borderColor: line,
                        paddingTop: 12,
                      }}
                    >
                      <Text style={{ ...txt(13, muted), flex: 1 }}>
                        {c.tags || "Saved privately"}
                      </Text>
                      {icon("Edit item", Pencil, () => {
                        D(c);
                        M(c.id);
                      })}
                      {icon(
                        "Delete item",
                        Trash2,
                        () =>
                          Alert.alert("Delete item?", c.title, [
                            { text: "Cancel" },
                            {
                              text: "Delete",
                              style: "destructive",
                              onPress: () => void v.run(() => v.remove(c.id)),
                            },
                          ]),
                        muted,
                      )}
                    </View>
                  </View>
                  {ads &&
                    (i + 1) % 5 === 0 &&
                    i + 1 < cards.length &&
                    width >= 340 && (
                      <View
                        style={{
                          alignItems: "center",
                          marginVertical: 10,
                          gap: 6,
                        }}
                      >
                        <Text style={txt(11, muted)}>Advertisement</Text>
                        <LibraryBanner />
                      </View>
                    )}
                </React.Fragment>
              ))}
            </>
          )}
        </View>
      </ScrollView>
      {v.active && !draftMode && !keyboard && (
        <View
          accessibilityRole="tablist"
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 8,
            paddingBottom: Math.max(insets.bottom, 10),
            backgroundColor: paper,
            borderTopColor: line,
            borderTopWidth: 1,
          }}
        >
          {tabs.map(([name, Icon]) => {
            const selected = name === current,
              add = name === "Add";
            return (
              <Pressable
                key={name}
                disabled={v.busy}
                accessibilityRole={add ? "button" : "tab"}
                accessibilityLabel={add ? "Add item" : name}
                accessibilityState={{ selected }}
                onPress={() => navigate(name)}
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: "center",
                  minHeight: 54,
                  justifyContent: "center",
                  opacity: pressed ? 0.65 : 1,
                  gap: 4,
                })}
              >
                <View
                  style={{
                    backgroundColor: add
                      ? accent
                      : selected
                        ? tint
                        : "transparent",
                    height: add ? 48 : 31,
                    width: add ? 48 : 49,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: add ? 17 : 13,
                  }}
                >
                  {ico(
                    Icon,
                    add ? "white" : selected ? blue : muted,
                    add ? 25 : 21,
                  )}
                </View>
                {!add && (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={txt(
                      width < 370 ? 10 : 11,
                      selected ? blue : muted,
                      "Bold",
                    )}
                  >
                    {name}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
