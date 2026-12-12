/*
 * FaceDisplay — GC9A01 companion
 * Modes: Face (anim.bin) / Clock / Weather / FacePeek / WeatherClock
 * Control: BLE (FaceDisplay) + Wi-Fi (NTP + Open-Meteo)
 */

#include "app_state.h"
#include "ble_service.h"
#include "config.h"
#include "face_engine.h"
#include "widgets.h"
#include "wifi_weather.h"

#include <Adafruit_GC9A01A.h>
#include <LittleFS.h>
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
    } else if (gState.mode == MODE_WEATHER_CLOCK) {
      widgets.drawWeatherClock();
      gState.dirtyUi = false;
    }
  }
  if ((gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK) &&
      gState.expression != lastExpr) {
    lastExpr = gState.expression;
    face.setExpression(gState.expression);
  }
  // Brightness changes must force a face redraw even if expression is unchanged
  if (gState.dirtyUi &&
      (gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK)) {
    face.forceRedraw();
  }
}

void handleSerial() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();
  if (line.length() == 0) return;

  if (line.equalsIgnoreCase("help")) {
    Serial.println("Commands:");
    Serial.println("  mode <0-4>   face|clock|weather|peek|weather+clock");
    Serial.println("  expr <0-6>   idle|blink|happy|sleepy|talk|surprised|refill");
    Serial.println("  bright <0-100>");
    Serial.println("  chat <text> show speech bubble on face");
    Serial.println("  status");
    return;
  }
  if (line.equalsIgnoreCase("status")) {
    Serial.printf("mode=%u expr=%u bright=%u wifi=%d time=%d anim=%d\n",
                  (unsigned)gState.mode, (unsigned)gState.expression,
                  gState.brightness, gState.wifiConnected, gState.timeSynced,
                  face.ready());
    return;
  }
  if (line.startsWith("mode ")) {
    int v = line.substring(5).toInt();
    if (v >= 0 && v < MODE_COUNT) {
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
  if (line.startsWith("chat ")) {
    String msg = line.substring(5);
    msg.trim();
    size_t n = msg.length();
    if (n > CHAT_BUBBLE_MAX) n = CHAT_BUBBLE_MAX;
    memcpy(gState.chatBubble, msg.c_str(), n);
    gState.chatBubble[n] = '\0';
    gState.chatBubbleUntilMs = millis() + CHAT_BUBBLE_MS;
    gState.chatBubbleFresh = true;
    gState.expression = EXPR_TALK;
    gState.mode = MODE_FACE;
    gState.dirtyUi = true;
    Serial.printf("chat (%u chars)\n", (unsigned)n);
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

  if (!LittleFS.begin(false)) {
    Serial.println("LittleFS mount failed, formatting...");
    if (!LittleFS.begin(true)) {
      Serial.println("LittleFS format failed");
    }
  }

  wifiWeather.begin();
  face.begin(&tft);
  widgets.begin(&tft);

  ble.begin([]() {
    applyUiFromState();
    ble.notifyStatus();
  });

  face.setExpression(gState.expression);
  lastExpr = gState.expression;
  applyUiFromState();

  Serial.println("Ready. BLE name: FaceDisplay — type help");
}

static bool chatBubbleActive() {
  return gState.chatBubble[0] && millis() <= gState.chatBubbleUntilMs;
}

void loop() {
  handleSerial();
  wifiWeather.loop();
  ble.loop();

  // New chat: wipe clock/weather, show one talk frame, stamp bubble on top
  if (gState.chatBubbleFresh) {
    gState.chatBubbleFresh = false;
    tft.fillScreen(COLOR_BG);
    gState.mode = MODE_FACE;
    gState.dirtyUi = true;
    applyUiFromState();
    gState.dirtyUi = false;
    face.forceRedraw();
    face.tick();  // one frame under the bubble (top band skipped)
    widgets.drawChatBubble();
  }

  if (gState.mode == MODE_FACE || gState.mode == MODE_FACE_PEEK) {
    if (gState.dirtyUi) {
      applyUiFromState();
      gState.dirtyUi = false;
    }

    if (chatBubbleActive()) {
      // Freeze face animation while the bubble is up so new frames
      // cannot paint over the message. Bubble stays the top layer.
      static uint32_t lastBubblePaintMs = 0;
      if (millis() - lastBubblePaintMs >= 200) {
        widgets.drawChatBubble();
        lastBubblePaintMs = millis();
      }
    } else {
      if (gState.chatBubble[0]) {
        // Just expired — clear stale text so the next blit can reclaim the band
        gState.chatBubble[0] = '\0';
        face.forceRedraw();
      }
      face.tick();
      if (face.didBlit()) {
        if (gState.mode == MODE_FACE_PEEK) {
          widgets.drawFacePeekChip(true);
        }
      }
    }
  } else {
    widgets.tick();
  }
}
