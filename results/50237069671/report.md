# Emulator check
Android 14, WebView ['113.0.5672.136']

## 1. Old build with data, then upgrade
Performing Streamed Install
Success
Page picture: 01-old-first-screen-page.png
JS seed data on old build: {"n":"Emu Tester","w":1}
JS old build after restart: {"name":"Emu Tester","weights":["2026-12-10=150.5"],"welcomed":true,"lang":null,"ver":"15.12"}
Page picture: 02-old-with-data-page.png
Performing Streamed Install
Success

### after-upgrade

Screenshot: 03-after-upgrade.png
Screen text: 
Page picture: 04-after-upgrade-page.png
JS data after upgrade: {"name":"Emu Tester","weights":["2026-12-10=150.5"],"welcomed":true,"lang":null,"ver":"15.0"}
JS update info after upgrade: {"bundled":true,"apkVer":"15.0","ver":"15.0","sha":"8af76cb6a947b5eeda39e42043bf3b2aaa0c215c","updated":false,"trial":false,"pending":"","checking":true,"checked":1797574116191,"error":""}
Page picture: 05-after-upgrade-second-open-page.png
JS data after second open (15.1 update applied): {"name":"Emu Tester","weights":["2026-12-10=150.5"],"welcomed":true,"lang":null,"ver":"15.0"}
JS update info second open: {"bundled":true,"apkVer":"15.0","ver":"15.0","sha":"8af76cb6a947b5eeda39e42043bf3b2aaa0c215c","updated":false,"trial":false,"pending":"","checking":true,"checked":1797574160015,"error":""}
JS add a weight in new app: 2

### offline-with-data

Screenshot: 06-offline-with-data.png
Screen text: 
Page picture: 07-offline-with-data-page.png
JS data offline: {"name":"Emu Tester","weights":["2026-12-10=150.5","2026-12-11=149"],"welcomed":true,"lang":null,"ver":"15.0"}

## 2. Spanish
JS set Spanish: ok
Page picture: 08-spanish-home-page.png
JS data in Spanish: {"name":"Emu Tester","weights":["2026-12-10=150.5","2026-12-11=149"],"welcomed":true,"lang":"es","ver":"15.0"}

## 3. Fresh install
Performing Streamed Install
Success

### fresh-first-screen

Screenshot: 09-fresh-first-screen.png
Screen text: 
Page picture: 10-fresh-first-screen-page.png
JS update info fresh: {"bundled":true,"apkVer":"15.0","ver":"15.0","sha":"8af76cb6a947b5eeda39e42043bf3b2aaa0c215c","updated":false,"trial":false,"pending":"","checking":true,"checked":1797574271832,"error":""}
Page picture: 11-fresh-second-open-page.png
JS second open: version, color fix, picker background: {"ver":"15.0","shim":0,"card":"rgba(0, 0, 0, 0)"}
