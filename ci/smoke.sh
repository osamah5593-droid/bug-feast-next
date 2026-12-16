#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
mkdir -p build/views
if [[ -e /dev/kvm && ! -w /dev/kvm ]]; then
  sudo setfacl -m "u:$(id -un):rw" /dev/kvm
fi
IMG='system-images;android-34;google_apis;x86_64'
sdkmanager "$IMG" >/dev/null
echo no | avdmanager create avd -n feast -k "$IMG" --force
emulator -avd feast -no-window -gpu swiftshader_indirect -no-boot-anim -no-audio -no-snapshot -camera-back none -memory 3072 -cores 2 > build/boot.log 2>&1 &
EMU=$!
trap 'adb emu kill || true' EXIT
for n in {1..100}; do
  if ! kill -0 "$EMU"; then tail -50 build/boot.log; exit 1; fi
  if adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; then break; fi
  sleep 3
done
adb shell getprop sys.boot_completed | grep 1
adb shell wm size 780x1688
adb shell wm density 320
adb shell input keyevent 82
adb install build/BugFeast.apk
APP=com.osamah5593.bugfeastnext
adb logcat -c
adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1
sleep 12
snapshot() {
  adb shell pidof "$APP"
  adb exec-out screencap -p > "build/views/$1.png"
}
snapshot map
adb shell input tap 390 1360
sleep 3
snapshot strawberry
adb shell input tap 478 1450
sleep 1
snapshot playing
adb shell input keyevent KEYCODE_BACK
sleep 2
snapshot pause
adb logcat -d -s godot AndroidRuntime >build/views/engine.log
tail -30 build/views/engine.log
if grep -E 'SCRIPT ERROR|FATAL EXCEPTION|Parse Error' build/views/engine.log; then exit 1; fi
if cmp -s build/views/map.png build/views/strawberry.png; then exit 1; fi
