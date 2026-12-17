// Isolate CI builds from both Play and individually signed testing builds.
const fs = require("node:fs");
const path = "android/app/build.gradle";
const source = fs.readFileSync(path, "utf8");
if (!source.includes("release {"))
  throw Error("Could not find release variant");
if (!source.includes('applicationIdSuffix ".preview"')) {
  fs.writeFileSync(
    path,
    source.replace(
      "release {",
      'release {\n            applicationIdSuffix ".preview"',
    ),
  );
}
