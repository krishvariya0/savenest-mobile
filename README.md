# SaveNest for Android

## Run locally with Expo Go

Use Node 22 or 24 and [Expo Go for SDK 54 on Android](https://expo.dev/go?device=true&platform=android&sdkVersion=54). From this repo run:

```sh
npm ci
npm start
```

Connect your phone and laptop to the same local network and scan Metro’s QR code from Expo Go. If Metro cached a previous build, use `npm start -- --clear`. No Android Studio, signing key or private API key is needed for Expo Go. The public SaveNest Supabase configuration is included. Use a test account because saves sync with the live library.

Expo Go skips the native Google Mobile Ads bridge. Signed test builds use test ads. Native production ads require the approved AdMob setup. Only the production build profile contains real ad IDs.

## Navigation

Sign in, generate or enter your vault key, then open Library, Collections, Add, Search or Settings. Tap a collection to filter the library. The center Add button keeps the current collection. Android Back dismisses the current detail, returns to Library or locks the vault. The editor asks before discarding changes. Use Settings for privacy, thumbnails, sign-out and account deletion.

Keep the vault key in a password manager. A lost key cannot be recovered. Account identity, timestamps, sizes and record identifiers remain visible. Previews contact image hosts only when enabled. Attachments are limited to 400 KB.

## Verification

Run `npm run check` and `npm test` for TypeScript, encryption, link classification and back-navigation tests. Run `npx expo install --check` to check compatibility with the pinned SDK.

## Android builds

Use JDK 17 and Android SDK 36. A fresh checkout with npm ci and npx expo run:android creates a local development build. The GitHub Actions preview has its own test package ID and a development signature. Never distribute it as a Play release.

For a signed testing APK, use a fresh checkout with npm ci. Set SAVENEST_STORE to your absolute PKCS12 path, SAVENEST_PASSWORD in your secret manager and SAVENEST_TEST=yes. Leave the Android ad environment values unset for testing. Run:

```sh
npx expo prebuild -p android --no-install
node release.cjs
cd android
./gradlew :app:assembleRelease -Pexpo.useLegacyPackaging=true
```

On Windows use gradlew.bat. For Play, use a separate fresh checkout without SAVENEST_TEST, supply both Android production ad values from eas.json before prebuild and replace assembleRelease with bundleRelease. Never commit the signing credentials. Use a separate Supabase project for development if needed by copying .env.example to .env and overriding the public URL and publishable key.
