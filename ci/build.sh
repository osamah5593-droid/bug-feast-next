#!/usr/bin/env bash
set -euo pipefail
ROOT="$(pwd)"
mkdir -p build
OUT="$ROOT/build"
G=4.5.1
REL="https://github.com/godotengine/godot/releases/download/$G-stable"
fetch() {
  curl --fail --location --retry 3 --silent --show-error "$REL/$1" -o "$OUT/$1"
}
if [[ "$1" == android ]]; then
  BIN="Godot_v$G-stable_linux.x86_64"
  fetch "$BIN.zip"
  unzip -qo "$OUT/$BIN.zip" -d "$OUT"
  EDITOR="$OUT/$BIN"
  CONFIG="$HOME/.config/godot"
  DATA="$HOME/.local/share/godot"
  TEMPLATE='android*'
  mkdir -p "$CONFIG"
  cat > "$CONFIG/editor_settings-4.5.tres" <<SETTINGS
[gd_resource type="EditorSettings" format=3]

[resource]
export/android/java_sdk_path = "$JAVA_HOME"
export/android/android_sdk_path = "$ANDROID_HOME"
SETTINGS
else
  ARCHIVE="Godot_v$G-stable_macos.universal.zip"
  fetch "$ARCHIVE"
  ditto -x -k "$OUT/$ARCHIVE" "$OUT"
  EDITOR="$OUT/Godot.app/Contents/MacOS/Godot"
  DATA="$HOME/Library/Application Support/Godot"
  TEMPLATE='ios.zip'
fi
chmod +x "$EDITOR"
"$EDITOR" --headless --version
TEMPLATES="$DATA/export_templates/$G.stable"
mkdir -p "$TEMPLATES"
TPZ="Godot_v$G-stable_export_templates.tpz"
fetch "$TPZ"
unzip -qjo "$OUT/$TPZ" "templates/$TEMPLATE" "templates/version.txt" -d "$TEMPLATES"
"$EDITOR" --headless --path mobile --import
if [[ "$1" == android ]]; then
  export PATH="$OUT:$PATH"
  ln -sf "$EDITOR" "$OUT/godot"
  npm test 2>&1 | tee "$OUT/test.log"
  if grep -q "SCRIPT ERROR" "$OUT/test.log"; then exit 1; fi
  "$EDITOR" --headless --path mobile --export-release Android "$OUT/unsigned.apk"
  BT=$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | grep -E '/[0-9]+[.][0-9]+[.][0-9]+$' | sort -V | tail -1)
  "$BT/zipalign" -f -P 16 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
  KS="$RUNNER_TEMP/feast.keystore"
  keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Bug Feast Test,O=Development,C=SA" -noprompt
  "$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --out "$OUT/BugFeast.apk" "$OUT/aligned.apk"
  "$BT/apksigner" verify --verbose "$OUT/BugFeast.apk"
  "$BT/aapt" dump badging "$OUT/BugFeast.apk" | grep -E 'package:|launchable-activity:|application-label:'
  unzip -qjo "$OUT/$TPZ" templates/ios.zip -d "$TEMPLATES"
fi
mkdir -p "$OUT/ios"
  "$EDITOR" --headless --path mobile --export-release iOS "$OUT/ios/BugFeast.ipa"
  cd "$OUT/ios"
  test -d BugFeast.xcodeproj
  perl -pi -e 's/XXXXXXXXXX/""/g' BugFeast.xcodeproj/project.pbxproj
  grep -F 'DEVELOPMENT_TEAM = "";' BugFeast.xcodeproj/project.pbxproj
  test -s BugFeast.pck
  if [[ "$1" == android ]]; then
    cd ..
    zip -qry BugFeast-Xcode.zip ios
    exit 0
  fi
if [[ "$1" == ios ]]; then
  plutil -lint BugFeast.xcodeproj/project.pbxproj
  xcodebuild -project BugFeast.xcodeproj -scheme BugFeast -sdk iphoneos -configuration Release -destination 'generic/platform=iOS' -derivedDataPath "$OUT/Derived" CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM= build > "$OUT/xcode.log" 2>&1 || { tail -90 "$OUT/xcode.log"; exit 1; }
  APP="$OUT/Derived/Build/Products/Release-iphoneos/BugFeast.app"
  test -d "$APP"
  mkdir -p ../unsigned/Payload
  ditto "$APP" ../unsigned/Payload/BugFeast.app
  (cd ../unsigned && zip -qry ../BugFeast-unsigned.ipa Payload)
  cd ..
  zip -qry BugFeast-iOS.zip ios BugFeast-unsigned.ipa
fi
