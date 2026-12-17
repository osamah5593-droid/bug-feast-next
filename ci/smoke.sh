#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p build/views "$ANDROID_AVD_HOME"
if [[ -e /dev/kvm && ! -w /dev/kvm ]]; then
  sudo setfacl -m "u:$(id -un):rw" /dev/kvm
fi
IMG='system-images;android-34;google_apis;x86_64'
sdkmanager "$IMG" >/dev/null
echo no | avdmanager create avd -n feast -k "$IMG" --force
# Command-line tools and emulator releases can disagree on the default AVD directory.
if [[ ! -f "$ANDROID_AVD_HOME/feast.ini" ]]; then
  AVD_INI=$(find "$HOME" -name feast.ini -print -quit)
  test -f "$AVD_INI"
  export ANDROID_AVD_HOME="$(dirname "$AVD_INI")"
fi
emulator -list-avds | grep -x feast
emulator -avd feast -no-window -gpu swangle -no-boot-anim -no-audio -no-snapshot -camera-back none -memory 3072 -cores 2 > build/boot.log 2>&1 &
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
# Wait for the launcher and package manager on freshly booted CI emulators.
adb shell wm dismiss-keyguard || true
for attempt in 1 2 3; do
  adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -p "$APP" || true
  sleep 12
  if adb shell pidof "$APP"; then break; fi
  adb logcat -d -s godot AndroidRuntime ActivityManager | tail -60
done
snapshot() {
  adb exec-out screencap -p > "build/views/$1.png"
  if ! adb shell pidof "$APP"; then
    adb logcat -d -s godot AndroidRuntime ActivityManager | tail -60
    exit 1
  fi
}
snapshot map
adb shell input tap 390 1000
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
if grep -E 'SCRIPT ERROR|FATAL EXCEPTION|Parse Error|Program linking failed' build/views/engine.log; then exit 1; fi
if cmp -s build/views/map.png build/views/strawberry.png; then exit 1; fi
