/*
 * FaceDisplay — GC9A01 companion
 * Modes: Face / Clock / Weather / FacePeek
 * Control: BLE (FaceDisplay) + Wi-Fi (NTP + Open-Meteo)
 * Serial bench: mode N | expr N | bright N | help
 */

#include "app_state.h"
#include "ble_service.h"
#include "config.h"
#include "face_engine.h"
#include "widgets.h"
#include "wifi_weather.h"

#include <Adafruit_GC9A01A.h>
#include <SPI.h>

Adafruit_GC9A01A tft(TFT_CS, TFT_DC, TFT_RST);
FaceEngine face;
Widgets widgets;
WifiWeather wifiWeather;
BleService ble;

static Expression lastExpr = EXPR_COUNT;
static DisplayMode lastMode = (DisplayMode)255;

void applyUiFromState() {
  if (gState.mode != lastMode || gState.dirtyUi) {
    lastMode = gState.mode;
    if (gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK) {
      face.setExpression(gState.expression);
      lastExpr = gState.expression;
      face.forceRedraw();
    } else if (gState.mode == MODE_CLOCK) {
      widgets.drawClock();
      gState.dirtyUi = false;
    } else if (gState.mode == MODE_WEATHER) {
      widgets.drawWeather();
      gState.dirtyUi = false;
    }
  }
  if ((gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK) &&
      gState.expression != lastExpr) {
    lastExpr = gState.expression;
    face.setExpression(gState.expression);
  }
}

void handleSerial() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();
  if (line.length() == 0) return;

  if (line.equalsIgnoreCase("help")) {
    Serial.println("Commands:");
    Serial.println("  mode <0-3>   face|clock|weather|peek");
    Serial.println("  expr <0-5>   idle|blink|happy|sleepy|talk|surprised");
    Serial.println("  bright <0-100>");
    Serial.println("  status");
    return;
  }
  if (line.equalsIgnoreCase("status")) {
    Serial.printf("mode=%u expr=%u bright=%u wifi=%d time=%d\n",
                  (unsigned)gState.mode, (unsigned)gState.expression,
                  gState.brightness, gState.wifiConnected, gState.timeSynced);
    return;
  }
  if (line.startsWith("mode ")) {
    int v = line.substring(5).toInt();
    if (v >= 0 && v <= 3) {
      gState.mode = (DisplayMode)v;
      gState.dirtyUi = true;
      applyUiFromState();
      Serial.printf("mode=%d\n", v);
    }
    return;
  }
  if (line.startsWith("expr ")) {
    int v = line.substring(5).toInt();
    if (v >= 0 && v < EXPR_COUNT) {
      gState.expression = (Expression)v;
      gState.dirtyUi = true;
      applyUiFromState();
      Serial.printf("expr=%d\n", v);
    }
    return;
  }
  if (line.startsWith("bright ")) {
    int v = line.substring(7).toInt();
    if (v < 0) v = 0;
    if (v > 100) v = 100;
    gState.brightness = (uint8_t)v;
    gState.dirtyUi = true;
    face.forceRedraw();
    Serial.printf("bright=%d\n", v);
    return;
  }
  Serial.println("Unknown. Type help");
}

void setup() {
  Serial.begin(115200);
  delay(400);
  Serial.println("FaceDisplay boot");

#ifdef TFT_BL
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);
#endif

  SPI.begin(TFT_SCLK, -1, TFT_MOSI, TFT_CS);
  tft.begin();
  tft.setSPISpeed(40000000);
  tft.setRotation(0);
  tft.fillScreen(COLOR_BG);

  wifiWeather.begin();
  face.begin(&tft);
  widgets.begin(&tft);
  // FacePeek clock is composited into the same offscreen buffer as the face
  // so it doesn't flash after each SPI blit.
  face.setOverlay([](GFXcanvas16 *c) {
    if (gState.mode == MODE_FACE_PEEK) {
      Widgets::drawFacePeekOnCanvas(c);
    }
  });

  ble.begin([]() {
    applyUiFromState();
    ble.notifyStatus();
  });

  face.setExpression(gState.expression);
  lastExpr = gState.expression;
  applyUiFromState();

  Serial.println("Ready. BLE name: FaceDisplay — type help");
}

void loop() {
  handleSerial();
  wifiWeather.loop();
  ble.loop();

  if (gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK) {
    if (gState.dirtyUi) {
      applyUiFromState();
      gState.dirtyUi = false;
    }
    face.tick();
  } else {
    widgets.tick();
  }
}
