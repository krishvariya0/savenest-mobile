# SaveNest for Android

Run npm ci, npm test and npx expo run:android with JDK 17 and Android SDK 36. Use npx eas-cli build --platform android --profile preview for internal APK distribution. Production builds need your own signing credentials. Never distribute a debug-signed build as a store release.

The app targets the SaveNest project using its public client configuration. For a different project, copy .env.example to .env, fill both public Supabase values, and run schema.sql from savenest-web on a fresh database. Login is email-only. Use only public client keys here.

Generate a vault key once and back it up privately. Paste the same key on each device. Losing it permanently prevents access. Account identity, timestamps, sizes and opaque record IDs remain visible. Remote thumbnails contact image hosts when enabled. Video URLs and files up to 400 KB are supported. Sync refreshes full records. Test on real devices with two accounts before launch. Sessions are in memory on mobile.

AdMob uses test IDs by default. Supply the app ID and platform banner unit together for production, configure consent messages and review privacy disclosures. A banner appears after five items when another item follows. Android file export is platform-specific.

The Android production EAS profile supplies the SaveNest AdMob application and banner IDs. The preview profile uses Google test inventory. Complete the payment profile, store listing and Google review before monetization. Do not use production ad units for development.

## Signed local release
For a fresh checkout use npm ci and set ADMOB_ANDROID_APP_ID and EXPO_PUBLIC_BANNER_ID from eas.json for production. Set SAVENEST_STORE to the absolute path to the private PKCS12 file and SAVENEST_PASSWORD via a secret manager. Run npx expo prebuild -p android --no-install and node release.cjs. In android run ./gradlew :app:bundleRelease -PreactNativeArchitectures=arm64-v8a. For testing use a fresh working directory, omit ad environment values, set SAVENEST_TEST=yes and run assembleRelease. Never reuse generated bundles across environments. The GitHub preview workflow creates a separate debug-signed build. The public certificate fingerprint is in TESTING.md.
