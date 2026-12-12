#pragma once

#include "config.h"
#include <Arduino.h>

struct WeatherCache {
  bool valid = false;
  float tempC = 0;
  int weatherCode = 0;  // Open-Meteo WMO code
  uint32_t fetchedAtMs = 0;
};

struct AppState {
  DisplayMode mode = MODE_FACE;
  Expression expression = EXPR_IDLE;
  uint8_t brightness = 80;  // 0–100
  int16_t tzOffsetMin = 0;  // minutes from UTC
  float lat = 48.8566f;     // default Paris
  float lon = 2.3522f;
  bool useCelsius = true;

  String wifiSsid;
  String wifiPass;
  bool wifiConnected = false;
  bool timeSynced = false;
  bool wifiConnectRequested = false;

  WeatherCache weather;
  bool dirtyUi = true;

  // Speech bubble from pot-chat (UTF-8 / ASCII, shown above the face)
  char chatBubble[CHAT_BUBBLE_MAX + 1] = {0};
  uint32_t chatBubbleUntilMs = 0;
  bool chatBubbleFresh = false;  // clear screen + stamp bubble ASAP
};

extern AppState gState;
