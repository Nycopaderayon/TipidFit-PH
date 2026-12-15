# Building TipidFit PH — Android APK & iOS App (private, not in stores)

App ID: `ph.tipidfit.app` · Web code: `www/` (copy of the PWA) · Native projects: `android/`, `ios/`

## ✅ Android APK — ready to share now

**File:** `TipidFitPH.apk` (in this folder, ~4.5 MB, v1.0, Android 8.0+)

1. Send the APK file to your friend (USB, Bluetooth, Messenger, Google Drive, etc.).
2. On their phone: tap the APK → if prompted, allow **"Install unknown apps"** for the file manager / browser you opened it from.
3. Tap **Install**. Done — no Play Store needed. Because it is a debug-signed APK, updates must be built from this same PC.

### Rebuild the APK after editing the web app
Prereqs already installed on this PC: Node, Microsoft OpenJDK 21, Android SDK (`%LOCALAPPDATA%\Android\Sdk`, platform 37 + build-tools 37).

```powershell
cd C:\Users\Acer\Desktop\DietaryApp
# 1) after editing index.html, copy it into www and sync:
Copy-Item index.html,manifest.json,sw.js www -Force
Copy-Item icons\*.png www\icons -Force
npx cap sync android
# 2) build:
cd android
$env:JAVA_HOME="C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot"
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
.\gradlew.bat assembleDebug
Copy-Item app\build\outputs\apk\debug\app-debug.apk ..\TipidFitPH.apk -Force
```

## 🍎 iOS App — project ready, build needs a Mac

The Xcode project is in `ios/App/App.xcworkspace`. **iOS apps can only be compiled on macOS with Xcode** — this Windows PC cannot produce an `.ipa`. (The `cap sync ios` symlink error on Windows is expected and harmless.)

On any Mac (yours, a friend's, or a cloud Mac):
```bash
npm install
npx cap sync ios
open ios/App/App.xcworkspace
```
In Xcode: select your free **Personal Team** under Signing & Capabilities, plug in the iPhone, press Run. Free Apple IDs allow development installs on your own devices (no App Store, no paid developer account); rebuild every 7 days for those free-signed builds.

**No Mac right now?** On iPhone, open the hosted PWA link in Safari → Share → **Add to Home Screen**. It installs and works offline like an app — this is the fastest option for your friend.
