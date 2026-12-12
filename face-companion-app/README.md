# FaceDisplay companion (Flutter)

iOS + Android app for the ESP32-C3 **FaceDisplay** round LCD.

Controls expressions, display mode, brightness, Wi‑Fi provisioning, timezone, and location over **BLE**.

## First-time setup

This folder contains the Dart app sources and permission manifests. Generate the rest of the platform projects with Flutter:

```bash
cd face-companion-app
flutter create . --project-name face_companion_app --org com.facedisplay
flutter pub get
```

`flutter create .` merges without wiping `lib/` or the Android/iOS permission edits — if it overwrites manifests, re-check:

- Android: Bluetooth + location permissions in `android/app/src/main/AndroidManifest.xml`
- iOS: `NSBluetoothAlwaysUsageDescription` (+ location) in `ios/Runner/Info.plist`

## Run

```bash
flutter run
```

1. Grant Bluetooth (and Location on Android) when asked  
2. **Scan** for `FaceDisplay`  
3. Connect → pick **mode** / **expression**  
4. **Setup** → send Wi‑Fi SSID/password, lat/lon, timezone  

## UI

Mint-on-black to match the LCD face. Screens: Scan, Home (modes + expressions + brightness), Setup, Status.

## Protocol

See [`../esp32-c3-gc9a01-test/README.md`](../esp32-c3-gc9a01-test/README.md) and `lib/ble/protocol.dart`.
