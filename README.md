# Wird · وِرْد

Your daily duas after each prayer, in English, French and Arabic.

## Build
GitHub Actions builds the APK on every push to `main` (workflow: `.github/workflows/build.yml`).
Download it from the run's **Artifacts**.

## Files
- `www/index.html`: the whole app
- `android-res/`, `splash/`: app icon, themed icon, notification icon, splash screens
- `scripts/android-setup.js`: copies the icons, adds permissions, sets the version and the signing key
- `keystore/debug.keystore`: the signing key. **Never delete or replace it**, or updates will not install over the old app.
  SHA-256: 03:29:76:3D:1D:BF:A1:FB:5F:7B:5D:75:C5:8E:51:54:4A:2E:8F:63:7D:AD:EE:4A:4C:49:3E:2D:5A:40:98:11

## Update the app
Replace `www/index.html` and commit. The build runs again by itself.
Every build is signed with the same key and its version number is the GitHub run number,
so the new APK installs over the old one: no need to uninstall.
The build stops with "WRONG SIGNING KEY" if the key is ever different.

## Athar
`athar.json` and `athar-icon.png` list the app in Athar. Each build publishes a GitHub Release `v<run number>` with the APK. The repository must be public.
