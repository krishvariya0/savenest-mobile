// Apply only to generated native project for a local signed build.
const fs = require("node:fs"),
  file = "android/app/build.gradle";
let gradle = fs.readFileSync(file, "utf8");
if (!gradle.includes("SAVENEST_STORE")) {
  const anchor = gradle.lastIndexOf("signingConfig signingConfigs.debug");
  if (anchor < 0) throw Error("Review signing config before building");
  gradle = (
    gradle.slice(0, anchor) +
    "signingConfig signingConfigs.upload" +
    gradle.slice(anchor + "signingConfig signingConfigs.debug".length)
  ).replace(
    "signingConfigs {",
    `signingConfigs {
        upload {
            storeFile file(System.getenv("SAVENEST_STORE"))
            storePassword System.getenv("SAVENEST_PASSWORD")
            keyAlias "savenest"
            keyPassword System.getenv("SAVENEST_PASSWORD")
        }`,
  );
  fs.writeFileSync(file, gradle);
}
// Keep the system launch screen consistent with the app icon.
fs.writeFileSync("android/app/src/main/res/drawable/ic_launcher_background.xml", `<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
<item android:drawable="@color/splashscreen_background"/>
<item android:width="84dp" android:height="84dp" android:gravity="center" android:drawable="@mipmap/ic_launcher"/>
</layer-list>`)
const build=fs.readFileSync(file,'utf8').replace(/\n\s*applicationIdSuffix "\.testing"/g,'')
fs.writeFileSync(file,process.env.SAVENEST_TEST==='yes'?build.replace('signingConfig signingConfigs.upload','signingConfig signingConfigs.upload\n            applicationIdSuffix ".testing"'):build)
