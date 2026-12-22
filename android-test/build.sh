#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Android SDK required}}"
BT="$(find "$SDK/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
PLATFORM="$(find "$SDK/platforms" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)/android.jar"
test -f "$PLATFORM"
python3 tools/build-preview.py .apk-preview
mkdir -p .apk-out/{assets/web,res/drawable,classes,dex}
cp -a .apk-preview/app/. .apk-out/assets/web/
cp android-test/native.js .apk-out/assets/web/
cp app/logo-192.png .apk-out/res/drawable/icon.png
python3 - <<'PY'
from pathlib import Path
p=Path('.apk-out/assets/web/index.html')
s=p.read_text(); assert '<script defer src="content.js">' in s
p.write_text(s.replace('<script defer src="content.js">','<script defer src="native.js"></script><script defer src="content.js">'))
p=Path('.apk-out/assets/web/app.js')
s=p.read_text()
old="if('serviceWorker' in navigator) setupAppUpdates();"
assert s.count(old)==1
s=s.replace(old,"offlineReady=true;showOfflineStatus();")
start=s.index('function installView(){')
end=s.index('function showConnectionStatus()',start)
s=s[:start]+'''function installView(){
 $('view').innerHTML=heading('Установленное приложение','Алан халкъ 3.1 TEST · Android')+'<div class="card"><p>Учебные материалы встроены в APK и доступны без интернета.</p><p>Обновление — новой тестовой сборкой APK. Перед обновлением сохрани резервную копию прогресса.</p><a class="secondary" href="#progress">Резервная копия прогресса</a></div>';
}
'''+s[end:]
p.write_text(s)
PY
test ! -e .apk-out/assets/web/ru-kb.json
test ! -e .apk-out/assets/web/kb-ru.json
cmp app/content.js .apk-out/assets/web/content.js
cmp app/locales-content.js .apk-out/assets/web/locales-content.js
node --check .apk-out/assets/web/app.js
node --check .apk-out/assets/web/native.js
"$BT/aapt2" compile --dir .apk-out/res -o .apk-out/res.zip
"$BT/aapt2" link -I "$PLATFORM" --manifest android-test/AndroidManifest.xml -A .apk-out/assets -o .apk-out/unsigned.apk .apk-out/res.zip
javac -source 8 -target 8 -bootclasspath "$PLATFORM" -d .apk-out/classes android-test/src/MainActivity.java
"$BT/d8" --min-api 23 --lib "$PLATFORM" --output .apk-out/dex $(find .apk-out/classes -name '*.class')
(cd .apk-out/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 .apk-out/unsigned.apk .apk-out/aligned.apk
keytool -genkeypair -keystore .apk-out/test.jks -storepass android -keypass android -alias alan-test -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Alan Halk TEST"
"$BT/apksigner" sign --ks .apk-out/test.jks --ks-pass pass:android --key-pass pass:android --out .apk-out/Alan-halk-3.1-TEST.apk .apk-out/aligned.apk
"$BT/apksigner" verify --verbose --print-certs .apk-out/Alan-halk-3.1-TEST.apk
"$BT/aapt2" dump badging .apk-out/Alan-halk-3.1-TEST.apk
unzip -t .apk-out/Alan-halk-3.1-TEST.apk
sha256sum .apk-out/Alan-halk-3.1-TEST.apk
