# FaceDisplay — ESP32-C3 + 1.28" GC9A01

App-controlled round display: **Rive face frames** (`anim.bin` on LittleFS), **clock**, **weather**, over **BLE + Wi‑Fi**.

Companion app: [`../face-companion-app`](../face-companion-app).

## Wiring

| Display | ESP32-C3 SuperMini |
|---------|-------------------|
| VCC | 3.3V |
| GND | GND |
| SCL | GPIO **4** |
| SDA | GPIO **6** |
| RES | GPIO **3** |
| DC | GPIO **5** |
| CS | GPIO **7** |

If the module has **BL**, tie to 3.3V.

## Flash (PlatformIO / VS Code)

```bash
cd esp32-c3-gc9a01-test
# Face frames live on LittleFS — flash filesystem once (or after regenerating anim.bin)
pio run -t uploadfs
pio run -t upload
pio device monitor -b 115200
```

Board: `adafruit_qtpy_esp32c3` (USB CDC). If upload fails: hold **BOOT**, tap **RST**, release **BOOT**, upload; then **RST** alone to run.

Rebuild frames from PNGs: `python3 tools/frames_to_rgb565.py tools/frames` then `pio run -t uploadfs`.

BLE advertises as **`FaceDisplay`**.

## Serial bench commands

```
help
mode 0|1|2|3|4  # face | clock | weather | face+time | weather+clock
expr 0..5        # idle blink happy sleepy talk surprised
bright 0..100
status
```

## Modes

| Mode | Behavior |
|------|----------|
| Face | Mint procedural expressions |
| Clock | Large HH:MM + date (needs Wi‑Fi NTP) |
| Weather | Temp + icon from Open-Meteo (needs Wi‑Fi + lat/lon) |
| FacePeek | Face with time chip |
| WeatherClock | Large time + weather temp/icon |

## BLE protocol (v1)

Service `a1b2c3d0-e5f6-4a70-8c0d-00805f9b34fb`

| Characteristic UUID (…d1–d9) | Payload |
|------------------------------|---------|
| mode | u8 0–4 |
| expression | u8 0–5 |
| brightness | u8 0–100 |
| tz_offset | int16 LE minutes from UTC |
| geo | float32 LE lat + float32 LE lon |
| wifi_ssid / wifi_pass | UTF-8 (pass triggers connect) |
| status | notify JSON |
| temp_unit | u8 1=C 0=F |

Wi‑Fi SSID/password and settings persist in NVS.

## Notes

- Faces are **drawn in firmware** (not Rive frame packs) so multiple expressions fit in 4MB flash.
- Legacy Rive export tools remain under `tools/` if you still want bitmap experiments.
