#include "widgets.h"

#include "app_state.h"
#include <time.h>

void Widgets::begin(Adafruit_GC9A01A *tft) { tft_ = tft; }

void Widgets::centeredText(const char *msg, int16_t y, uint8_t size,
                           uint16_t color) {
  tft_->setTextSize(size);
  tft_->setTextColor(color);
  int16_t x1, y1;
  uint16_t w, h;
  tft_->getTextBounds(msg, 0, 0, &x1, &y1, &w, &h);
  tft_->setCursor((240 - (int16_t)w) / 2, y);
  tft_->print(msg);
}

void Widgets::drawClock() {
  if (!tft_) return;
  time_t now = time(nullptr);
  struct tm tmInfo;
  localtime_r(&now, &tmInfo);

  char hhmm[8];
  char dateBuf[24];
  snprintf(hhmm, sizeof(hhmm), "%02d:%02d", tmInfo.tm_hour, tmInfo.tm_min);
  strftime(dateBuf, sizeof(dateBuf), "%a %d %b", &tmInfo);

  tft_->fillScreen(COLOR_BG);
  centeredText(hhmm, 88, 5, COLOR_TEXT);
  centeredText(dateBuf, 150, 2, COLOR_MUTED);

  if (!gState.timeSynced) {
    centeredText("syncing…", 190, 1, COLOR_MUTED);
  }
  lastMinute_ = tmInfo.tm_min;
  lastClockDraw_ = millis();
}

const char *Widgets::weatherLabel(int code) const {
  // Open-Meteo WMO weather interpretation codes
  if (code == 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow";
  if (code >= 95) return "Storm";
  return "—";
}

void Widgets::drawWeatherIcon(int code, int16_t cx, int16_t cy) {
  uint16_t c = COLOR_FACE;
  if (code == 0) {
    // sun
    tft_->fillCircle(cx, cy, 18, c);
  } else if (code <= 3) {
    // cloud: overlapping circles
    tft_->fillCircle(cx - 12, cy + 4, 12, c);
    tft_->fillCircle(cx + 10, cy + 2, 14, c);
    tft_->fillCircle(cx, cy - 6, 12, c);
  } else if (code <= 67 || (code >= 80 && code <= 82)) {
    // rain: cloud + drops
    tft_->fillCircle(cx - 10, cy - 4, 10, c);
    tft_->fillCircle(cx + 8, cy - 6, 12, c);
    tft_->fillCircle(cx, cy - 12, 10, c);
    for (int i = -12; i <= 12; i += 8) {
      tft_->drawLine(cx + i, cy + 10, cx + i - 3, cy + 22, c);
    }
  } else {
    // snow / default flakes
    tft_->fillCircle(cx - 10, cy - 4, 10, c);
    tft_->fillCircle(cx + 8, cy - 6, 12, c);
    tft_->drawLine(cx - 8, cy + 14, cx + 8, cy + 14, c);
    tft_->drawLine(cx, cy + 6, cx, cy + 22, c);
    tft_->drawLine(cx - 6, cy + 10, cx + 6, cy + 18, c);
    tft_->drawLine(cx + 6, cy + 10, cx - 6, cy + 18, c);
  }
}

void Widgets::drawWeather() {
  if (!tft_) return;
  tft_->fillScreen(COLOR_BG);

  if (!gState.weather.valid) {
    centeredText("Weather", 100, 2, COLOR_TEXT);
    centeredText(gState.wifiConnected ? "fetching…" : "need Wi-Fi", 140, 1,
                 COLOR_MUTED);
    return;
  }

  drawWeatherIcon(gState.weather.weatherCode, 120, 70);

  float t = gState.weather.tempC;
  if (!gState.useCelsius) t = t * 9.0f / 5.0f + 32.0f;
  char tempBuf[16];
  snprintf(tempBuf, sizeof(tempBuf), "%.0f°%c", t, gState.useCelsius ? 'C' : 'F');
  centeredText(tempBuf, 130, 4, COLOR_TEXT);
  centeredText(weatherLabel(gState.weather.weatherCode), 180, 2, COLOR_MUTED);
}

void Widgets::drawFacePeekChip() {
  if (!tft_ || !gState.timeSynced) return;
  time_t now = time(nullptr);
  struct tm tmInfo;
  localtime_r(&now, &tmInfo);
  char hhmm[8];
  snprintf(hhmm, sizeof(hhmm), "%02d:%02d", tmInfo.tm_hour, tmInfo.tm_min);
  tft_->setTextSize(1);
  tft_->setTextColor(COLOR_MUTED);
  int16_t x1, y1;
  uint16_t w, h;
  tft_->getTextBounds(hhmm, 0, 0, &x1, &y1, &w, &h);
  tft_->setCursor((240 - (int16_t)w) / 2, 210);
  tft_->print(hhmm);
}

void Widgets::tick() {
  if (!tft_) return;
  if (gState.mode == MODE_CLOCK) {
    time_t now = time(nullptr);
    struct tm tmInfo;
    localtime_r(&now, &tmInfo);
    if (gState.dirtyUi || tmInfo.tm_min != lastMinute_ ||
        millis() - lastClockDraw_ > 30000) {
      drawClock();
      gState.dirtyUi = false;
    }
  } else if (gState.mode == MODE_WEATHER) {
    if (gState.dirtyUi) {
      drawWeather();
      gState.dirtyUi = false;
    }
  }
}
