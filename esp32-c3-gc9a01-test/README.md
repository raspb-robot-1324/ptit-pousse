# ESP32-C3 SuperMini + 1.28" GC9A01

Round LCD test + **Rive animation player** (frame playback — the Rive runtime does not run on ESP32).

## GPIO wiring

| Display | ESP32-C3 SuperMini |
|---------|-------------------|
| VCC | 3.3V |
| GND | GND |
| SCL | GPIO **4** |
| SDA | GPIO **6** |
| RES | GPIO **3** |
| DC | GPIO **5** |
| CS | GPIO **7** |

If the module has **BL**: tie to **3.3V**.

---

## Play a Rive animation on the screen

ESP32 plays **PNG frames** converted to `data/anim.bin` (Rive’s runtime does not run on the C3).

### 1. Get frames (free Rive plan)

Cloud PNG export is paid. Free plan: export a **`.riv`**, then capture frames locally.

1. In Rive: **Export** → download your `.riv`
2. From the project folder, serve the capture tool:

```bash
cd esp32-c3-gc9a01-test/tools/rive-capture
python3 -m http.server 8765
```

3. Open [http://localhost:8765](http://localhost:8765)
4. Choose your `.riv` → set FPS **12**, duration **~1.5–2 s** (≤ ~20 frames) → **Capture frames + download ZIP**
5. Unzip into `esp32-c3-gc9a01-test/tools/frames/`

If Preview shows state machine / animation names, paste the right name into the form if the default doesn’t play.

**Flash budget (4MB SuperMini):** custom `partitions.csv` gives ~2.9 MB LittleFS. Prefer `--size 220` and ≤ **24** frames. If `uploadfs` says filesystem full, lower size/FPS or drop frames.

### 2. Convert → `anim.bin`

```bash
cd esp32-c3-gc9a01-test
pip3 install pillow
python3 tools/frames_to_rgb565.py tools/frames --fps 12 --size 240
```

### 3. Flash filesystem + firmware

In VS Code / PlatformIO (project folder open):

```bash
pio run -t uploadfs    # uploads data/anim.bin to LittleFS
pio run -t upload      # uploads the player sketch
```

Then tap **RST** (not BOOT). The animation should loop on the round display.

Serial (115200) should print something like:

```text
Rive→GC9A01 player
Anim 240x240, 18 frames, 12 fps
```

If you see `No /anim.bin`, you skipped `uploadfs`.

---

## Smoke test (colors only)

Previous color-cycle sketch was replaced by the player. To bring colors back, say so and we can restore it as a second env.

## Upload tips

- Close Serial Monitor before upload  
- If stuck on `waiting for download`: release BOOT, tap RST  
- Prefer a direct USB port (hubs are flaky with C3 CDC)  
