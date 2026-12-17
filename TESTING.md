# SaveNest 1.2 release testing

Use Node 22 or 24, npm ci and npm test. Use your own verified test account and a fresh vault key. Never paste real user passwords, private upload keys or recovery keys in GitHub. Public values ship in the client.

| Public configuration | Value |
| --- | --- |
| Site | https://savenest-krishvariya.vercel.app |
| Privacy | https://savenest-krishvariya.vercel.app/privacy |
| Account removal | https://savenest-krishvariya.vercel.app/delete-account |
| Supabase URL | https://yklfpsxglsabkqtzpdso.supabase.co |
| Publishable key | sb_publishable_53boFG2oOXplZNe8njluHg_gzTx-nEz |
| Play application | me.krishvariya.savenest |
| Android app ID for AdMob | ca-app-pub-1880734309535029~5988208595 |
| Android production banner | ca-app-pub-1880734309535029/7484802297 |
| Android testing app | me.krishvariya.savenest.testing |
| Google test app ID | ca-app-pub-3940256099942544~3347511713 |
| Upload alias | savenest |
| Upload certificate SHA-256 | 19:7A:FB:01:43:70:88:77:E0:AC:3D:2A:A6:35:0E:86:1A:E0:0D:70:F3:39:28:3B:64:85:FE:0D:6C:A7:96:A8 |

## Device checks before publishing

1. Use the testing APK for ad checks. Sign up with email and verify the email link. Generate a key and store it in a password manager. Lock, reject a wrong key and unlock with the saved key.
2. Sign in on the website using the same account and key. Add a note in Gujarati, a YouTube link, a PDF link and a file below 400 KB. Verify search, edits, deletes, automatic collections, remote previews and theme switching on both clients.
3. Test an unrelated account for isolation. Only use a disposable account for account deletion. Sign out and check that the library is hidden.
4. Open a normal web page. Select text, open the clipper and review the draft in the web client. Check the thumbnail and collection. Check privileged pages are blocked.
5. Confirm Google consent and banner behavior after at least six items on a supported device. Use test ads only during development. Check offline and reconnect behavior.

## Android 13 checks

- Transfer the complete APK to Downloads. Use the extracted .apk if your browser changes the file type. Do not open the ZIP or AAB as an installer.
- Check bottom navigation with gesture and three-button navigation. Search opens the keyboard. Back should clear the query, close an open collection, prompt before discarding edits and lock from the library root.
- Run npm start with Expo Go SDK 54 and confirm the login screen is accessible without the AdMob bridge.
