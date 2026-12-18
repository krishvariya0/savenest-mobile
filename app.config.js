module.exports = {
  name: "SaveNest",
  slug: "savenest",
  scheme: "savenest",
  version: "1.2.0",
  icon: "./launcher.png",
  android: {
    versionCode: 4,
    allowBackup: false,
    blockedPermissions: [
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ],
    package: "me.krishvariya.savenest",
  },
  ios: { bundleIdentifier: "me.krishvariya.savenest" },
  plugins: [
    "expo-web-browser",
    [
      "react-native-google-mobile-ads",
      {
        androidAppId:
          process.env.ADMOB_ANDROID_APP_ID ||
          "ca-app-pub-3940256099942544~3347511713",
        iosAppId:
          process.env.ADMOB_IOS_APP_ID ||
          "ca-app-pub-3940256099942544~1458002511",
      },
    ],
  ],
};
