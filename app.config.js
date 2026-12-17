module.exports = {
  name: "SaveNest",
  slug: "savenest",
  scheme: "savenest",
  version: "1.0.0",
  android: { package: "me.krishvariya.savenest" },
  ios: { bundleIdentifier: "me.krishvariya.savenest" },
  plugins: [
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
