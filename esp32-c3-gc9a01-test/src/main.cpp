/*
 * GC9A01 animation player — plays /anim.bin from LittleFS (Rive PNG → RGB565).
 * Uses hardware SPI + writePixels (soft-SPI drawRGBBitmap is too slow for 220²).
 */

#include <Adafruit_GFX.h>
#include <Adafruit_GC9A01A.h>
#include <Arduino.h>
#include <FS.h>
#include <LittleFS.h>
#include <SPI.h>
#include <cstring>

#define TFT_SCLK 4
#define TFT_MOSI 6
#define TFT_CS 7
#define TFT_DC 5
#define TFT_RST 3
// #define TFT_BL 10

// Hardware SPI constructor (SCLK/MOSI via SPI.begin)
Adafruit_GC9A01A tft(TFT_CS, TFT_DC, TFT_RST);

static const char *ANIM_PATH = "/anim.bin";

struct __attribute__((packed)) AnimHeader {
  char magic[4];
  uint16_t width;
  uint16_t height;
  uint16_t frame_count;
  uint16_t fps;
};

static File animFile;
static AnimHeader header;
static uint16_t *frameBuf = nullptr;
static size_t frameBytes = 0;
static uint32_t frameDelayMs = 83;

bool loadHeader() {
  if (animFile.read((uint8_t *)&header, sizeof(header)) != sizeof(header)) {
    return false;
  }
  if (memcmp(header.magic, "R565", 4) != 0) {
    Serial.println("Bad anim magic (expected R565)");
    return false;
  }
  if (header.width == 0 || header.height == 0 || header.frame_count == 0) {
    return false;
  }
  frameBytes = (size_t)header.width * header.height * sizeof(uint16_t);
  frameDelayMs = header.fps ? (1000UL / header.fps) : 83;
  return true;
}

void showError(const char *msg) {
  Serial.println(msg);
  tft.fillScreen(GC9A01A_BLACK);
  tft.setTextColor(GC9A01A_RED);
  tft.setTextSize(2);
  tft.setCursor(20, 110);
  tft.println(msg);
}

void blitFrame(int16_t x, int16_t y) {
  const uint32_t count = (uint32_t)header.width * header.height;
  tft.startWrite();
  tft.setAddrWindow(x, y, header.width, header.height);
  tft.writePixels(frameBuf, count);
  tft.endWrite();
}

void setup() {
  Serial.begin(115200);
  delay(400);
  Serial.println("Rive→GC9A01 player (HW SPI)");

#ifdef TFT_BL
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);
#endif

  // ESP32-C3: SCK, MISO(-1), MOSI, SS
  SPI.begin(TFT_SCLK, /*MISO*/ -1, TFT_MOSI, TFT_CS);

  tft.begin();
  tft.setSPISpeed(40000000);
  tft.setRotation(0);

  // Brief boot flash, then black (matches animation background)
  tft.fillScreen(GC9A01A_DARKGREY);
  delay(150);
  tft.fillScreen(GC9A01A_BLACK);

  if (!LittleFS.begin(false)) {
    Serial.println("LittleFS mount failed, formatting…");
    if (!LittleFS.begin(true)) {
      showError("LittleFS fail");
      while (true) delay(1000);
    }
  }

  if (!LittleFS.exists(ANIM_PATH)) {
    showError("No anim.bin");
    Serial.println("Run: pio run -t uploadfs");
    while (true) delay(1000);
  }

  animFile = LittleFS.open(ANIM_PATH, "r");
  if (!animFile || !loadHeader()) {
    showError("Bad anim.bin");
    while (true) delay(1000);
  }

  frameBuf = (uint16_t *)malloc(frameBytes);
  if (!frameBuf) {
    showError("OOM frame");
    while (true) delay(1000);
  }

  Serial.printf("Anim %ux%u, %u frames, %u fps (%u ms/frame)\n", header.width,
                header.height, header.frame_count, header.fps, frameDelayMs);
  Serial.printf("File size %u, frame bytes %u\n", (unsigned)animFile.size(),
                (unsigned)frameBytes);

  tft.fillScreen(GC9A01A_BLACK);
}

void loop() {
  if (!animFile.seek(sizeof(AnimHeader))) {
    showError("seek fail");
    delay(1000);
    return;
  }

  const int16_t x = (tft.width() - (int16_t)header.width) / 2;
  const int16_t y = (tft.height() - (int16_t)header.height) / 2;

  for (uint16_t i = 0; i < header.frame_count; i++) {
    uint32_t t0 = millis();
    size_t n = animFile.read((uint8_t *)frameBuf, frameBytes);
    if (n != frameBytes) {
      Serial.printf("Short read frame %u (%u/%u)\n", i, (unsigned)n,
                    (unsigned)frameBytes);
      break;
    }

    blitFrame(x, y);

    uint32_t elapsed = millis() - t0;
    if (i == 0 || (i % 6) == 0) {
      Serial.printf("frame %u  blit+read %ums\n", i, elapsed);
    }
    if (elapsed < frameDelayMs) {
      delay(frameDelayMs - elapsed);
    }
  }
}
