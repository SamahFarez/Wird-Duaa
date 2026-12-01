// Runs after `npx cap sync android`. Safe to run more than once.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const app = path.join(root, "android", "app");
const res = path.join(app, "src", "main", "res");

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

// 1. App icon, themed icon, notification icon
copyDir(path.join(root, "android-res"), res);

// 2. Splash screens: replace every splash.png the template created
const sp = path.join(root, "splash");
for (const dir of fs.readdirSync(res)) {
  const target = path.join(res, dir, "splash.png"), src = path.join(sp, dir + ".png");
  if (fs.existsSync(target) && fs.existsSync(src)) fs.copyFileSync(src, target);
}

// 3. Manifest permissions for reminders and "Use my location"
const mf = path.join(app, "src", "main", "AndroidManifest.xml");
let m = fs.readFileSync(mf, "utf8");
for (const p of ["POST_NOTIFICATIONS", "RECEIVE_BOOT_COMPLETED", "SCHEDULE_EXACT_ALARM", "WAKE_LOCK", "ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION"]) {
  if (!m.includes("android.permission." + p))
    m = m.replace("</manifest>", `    <uses-permission android:name="android.permission.${p}" />\n</manifest>`);
}
fs.writeFileSync(mf, m);

// 4. Version code grows with every GitHub build, and the same signing key every time
const bg = path.join(app, "build.gradle");
let g = fs.readFileSync(bg, "utf8");
// versionCode = GitHub run number (Athar compares it with the release tag v<number>)
const code = parseInt(process.env.GITHUB_RUN_NUMBER || "1", 10);
g = g.replace(/versionCode\s+\d+/, "versionCode " + code).replace(/versionName\s+"[^"]*"/, `versionName "1.1.${code}"`);
if (!g.includes("fixedKey")) {
  g += `
android {
    signingConfigs {
        fixedKey {
            storeFile file("../../keystore/debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.fixedKey }
        release { signingConfig signingConfigs.fixedKey }
    }
}
`;
}
fs.writeFileSync(bg, g);
console.log("Wird android setup done (versionCode " + code + ")");
