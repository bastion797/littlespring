# Littlespring

An all-in-one personal health app: workouts, meal planning, recipes, grocery list, weight, sleep, mood and habits, with Sprig and his garden growing as you show up. It works offline, and your data stays on your device (encrypted), with an encrypted backup and sync if you want them.

## Use it

**Web app:** https://bastion797.github.io/littlespring/

Open it in any up-to-date browser. Nothing to install.

**Android app:** download `Littlespring.apk` from the [latest release](https://github.com/bastion797/littlespring/releases/latest) and open it on your phone. Android asks once to allow installing from your browser or Files app. The Android app adds home-screen widgets, the smart alarm and night mode, step counting, Health Connect and fingerprint lock.

## Install it on a computer (Windows, Mac or Linux)

Littlespring installs from the browser as its own app, with its own window, a desktop and Start menu icon, and automatic updates.

**Chrome or Edge (Windows, Mac, Linux)**
1. Open https://bastion797.github.io/littlespring/
2. Click the install icon at the right end of the address bar (a small screen with a down arrow). In Edge it may say "App available".
3. Click **Install**.

If you don't see the icon: Chrome menu (⋮) › **Cast, save and share** › **Install page as app**. Edge menu (…) › **Apps** › **Install this site as an app**.

**Safari (Mac, macOS Sonoma or newer)**
1. Open the link above.
2. **File** › **Add to Dock**.

**Firefox:** Firefox doesn't install web apps. Use the web app in a tab, or install from Chrome or Edge.

To uninstall, open the app, click the menu at the top of its window and choose **Uninstall**. In Safari, remove it from the Dock and from the Applications folder.

Your data lives in the browser you installed from. To move it to another browser or device, use **Me › Your data › Share backup**, or turn on **Sync with your other devices**.

## For developers

The web app is in the repository root (plain scripts, no build step). The Android app wraps it with Capacitor; Android-only code is in `native/`. Tests and the release routine are described in `tools/qa/README.md`.
