#include "widgets.h"

#include "app_state.h"
#include <math.h>
#include <time.h>

void Widgets::begin(Adafruit_GC9A01A *tft) { tft_ = tft; }

static uint16_t dim565(uint16_t c) {
  uint8_t b = gState.brightness;
  if (b >= 100) return c;
  if (b < 5) b = 5;
  uint8_t r = (c >> 11) & 0x1F;
  uint8_t g = (c >> 5) & 0x3F;
  uint8_t bl = c & 0x1F;
  r = (uint8_t)((r * b) / 100);
  g = (uint8_t)((g * b) / 100);
  bl = (uint8_t)((bl * b) / 100);
  return (uint16_t)((r << 11) | (g << 5) | bl);
}

void Widgets::centeredText(const char *msg, int16_t y, uint8_t size,
                           uint16_t color) {
  tft_->setTextSize(size);
  tft_->setTextColor(dim565(color));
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
  centeredText(hhmm, 80, 6, COLOR_TEXT);
  centeredText(dateBuf, 155, 2, COLOR_MUTED);

  if (!gState.timeSynced) {
    centeredText("syncing...", 195, 1, COLOR_MUTED);
  }
  lastMinute_ = tmInfo.tm_min;
  lastClockDraw_ = millis();
}

const char *Widgets::weatherLabel(int code) const {
  if (code == 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow";
  if (code >= 95) return "Storm";
  return "--";
}

void Widgets::drawWeatherIcon(int code, int16_t cx, int16_t cy) {
  uint16_t c = dim565(COLOR_FACE);
  if (code == 0) {
    tft_->fillCircle(cx, cy, 16, c);
    for (int a = 0; a < 8; a++) {
      float rad = a * (3.14159f / 4.0f);
      int16_t x0 = cx + (int16_t)(cosf(rad) * 22);
      int16_t y0 = cy + (int16_t)(sinf(rad) * 22);
      int16_t x1 = cx + (int16_t)(cosf(rad) * 30);
      int16_t y1 = cy + (int16_t)(sinf(rad) * 30);
      tft_->drawLine(x0, y0, x1, y1, c);
      tft_->drawLine(x0 + 1, y0, x1 + 1, y1, c);
    }
  } else if (code <= 3) {
    tft_->fillCircle(cx - 14, cy + 4, 12, c);
    tft_->fillCircle(cx + 12, cy + 2, 14, c);
    tft_->fillCircle(cx - 2, cy - 8, 13, c);
    tft_->fillRoundRect(cx - 26, cy + 2, 52, 16, 8, c);
  } else if (code <= 48) {
    for (int i = 0; i < 4; i++) {
      tft_->fillRoundRect(cx - 28, cy - 14 + i * 10, 56, 4, 2, c);
    }
  } else if (code <= 67 || (code >= 80 && code <= 82)) {
    tft_->fillCircle(cx - 12, cy - 6, 11, c);
    tft_->fillCircle(cx + 10, cy - 8, 13, c);
    tft_->fillCircle(cx, cy - 14, 11, c);
    tft_->fillRoundRect(cx - 24, cy - 4, 48, 12, 6, c);
    for (int i = -14; i <= 14; i += 7) {
      tft_->drawLine(cx + i, cy + 12, cx + i - 2, cy + 24, c);
      tft_->drawLine(cx + i + 1, cy + 12, cx + i - 1, cy + 24, c);
    }
  } else if (code <= 86) {
    tft_->fillCircle(cx - 12, cy - 6, 11, c);
    tft_->fillCircle(cx + 10, cy - 8, 13, c);
    tft_->fillRoundRect(cx - 24, cy - 4, 48, 12, 6, c);
    for (int i = -12; i <= 12; i += 12) {
      tft_->drawLine(cx + i - 4, cy + 14, cx + i + 4, cy + 14, c);
      tft_->drawLine(cx + i, cy + 10, cx + i, cy + 22, c);
      tft_->drawLine(cx + i - 3, cy + 12, cx + i + 3, cy + 20, c);
      tft_->drawLine(cx + i + 3, cy + 12, cx + i - 3, cy + 20, c);
    }
  } else {
    tft_->fillCircle(cx - 12, cy - 8, 11, c);
    tft_->fillCircle(cx + 10, cy - 10, 13, c);
    tft_->fillRoundRect(cx - 24, cy - 6, 48, 12, 6, c);
    tft_->fillTriangle(cx - 2, cy + 8, cx + 10, cy + 8, cx - 4, cy + 22, c);
    tft_->fillTriangle(cx - 6, cy + 18, cx + 8, cy + 18, cx - 2, cy + 32, c);
  }
}

void Widgets::drawWeather() {
  if (!tft_) return;
  tft_->fillScreen(COLOR_BG);

  if (!gState.weather.valid) {
    centeredText("Weather", 100, 2, COLOR_TEXT);
    centeredText(gState.wifiConnected ? "fetching..." : "need Wi-Fi", 140, 1,
                 COLOR_MUTED);
    return;
  }

  drawWeatherIcon(gState.weather.weatherCode, 120, 64);

  float t = gState.weather.tempC;
  if (!gState.useCelsius) t = t * 9.0f / 5.0f + 32.0f;
  char tempBuf[16];
  snprintf(tempBuf, sizeof(tempBuf), "%.0f %c", t,
           gState.useCelsius ? 'C' : 'F');
  centeredText(tempBuf, 128, 5, COLOR_TEXT);
  centeredText(weatherLabel(gState.weather.weatherCode), 178, 2, COLOR_MUTED);
}

void Widgets::drawWeatherClock() {
  if (!tft_) return;
  tft_->fillScreen(COLOR_BG);

  time_t now = time(nullptr);
  struct tm tmInfo;
  localtime_r(&now, &tmInfo);
  char hhmm[8];
  snprintf(hhmm, sizeof(hhmm), "%02d:%02d", tmInfo.tm_hour, tmInfo.tm_min);

  // Big clock on top half
  centeredText(hhmm, 48, 5, COLOR_TEXT);

  if (!gState.weather.valid) {
    centeredText(gState.wifiConnected ? "weather..." : "need Wi-Fi", 140, 2,
                 COLOR_MUTED);
  } else {
    drawWeatherIcon(gState.weather.weatherCode, 120, 118);

    float t = gState.weather.tempC;
    if (!gState.useCelsius) t = t * 9.0f / 5.0f + 32.0f;
    char tempBuf[16];
    snprintf(tempBuf, sizeof(tempBuf), "%.0f %c", t,
             gState.useCelsius ? 'C' : 'F');
    centeredText(tempBuf, 160, 3, COLOR_TEXT);
    centeredText(weatherLabel(gState.weather.weatherCode), 200, 2, COLOR_MUTED);
  }

  if (!gState.timeSynced) {
    centeredText("syncing...", 28, 1, COLOR_MUTED);
  }

  lastMinute_ = tmInfo.tm_min;
  lastClockDraw_ = millis();
}

void Widgets::drawChatBubble() {
  if (!tft_) return;
  if (!gState.chatBubble[0] || millis() > gState.chatBubbleUntilMs) {
    gState.chatBubble[0] = '\0';
    return;
  }

  const char *msg = gState.chatBubble;
  // Word-wrap into up to 3 lines of ~18 chars (text size 1 ≈ 6px wide)
  const int maxCols = 18;
  const int maxLines = 3;
  char lines[maxLines][maxCols + 1];
  int lineCount = 0;
  int col = 0;
  lines[0][0] = '\0';
  for (const char *p = msg; *p && lineCount < maxLines; p++) {
    if (*p == ' ' && col >= maxCols - 3) {
      lines[lineCount][col] = '\0';
      lineCount++;
      col = 0;
      if (lineCount >= maxLines) break;
      lines[lineCount][0] = '\0';
      continue;
    }
    if (col >= maxCols) {
      lines[lineCount][col] = '\0';
      lineCount++;
      col = 0;
      if (lineCount >= maxLines) break;
      lines[lineCount][0] = '\0';
    }
    lines[lineCount][col++] = *p;
    lines[lineCount][col] = '\0';
  }
  if (col > 0 && lineCount < maxLines) lineCount++;
  if (lineCount < 1) lineCount = 1;

  const int16_t pad = 6;
  const int16_t lineH = 10;
  const int16_t boxH = pad * 2 + lineCount * lineH;
  const int16_t boxW = 200;
  const int16_t boxX = (240 - boxW) / 2;
  const int16_t boxY = 10;

  // Opaque backdrop so clock/weather never shows through the bubble band
  tft_->fillRect(0, 0, 240, CHAT_BUBBLE_RESERVE_Y, COLOR_BG);

  // Full-bright mint so the bubble stays readable over the face
  uint16_t fill = COLOR_FACE;
  uint16_t ink = COLOR_BG;
  tft_->fillRoundRect(boxX, boxY, boxW, boxH, 10, fill);
  tft_->fillTriangle(110, boxY + boxH, 130, boxY + boxH, 120, boxY + boxH + 8,
                     fill);

  tft_->setTextSize(1);
  tft_->setTextColor(ink);
  for (int i = 0; i < lineCount; i++) {
    int16_t x1, y1;
    uint16_t w, h;
    tft_->getTextBounds(lines[i], 0, 0, &x1, &y1, &w, &h);
    tft_->setCursor((240 - (int16_t)w) / 2, boxY + pad + i * lineH);
    tft_->print(lines[i]);
  }
}

void Widgets::drawFacePeekChip(bool force) {
  if (!tft_ || !gState.timeSynced) return;
  time_t now = time(nullptr);
  struct tm tmInfo;
  localtime_r(&now, &tmInfo);
  if (!force && tmInfo.tm_min == lastPeekMinute_) return;
  lastPeekMinute_ = tmInfo.tm_min;

  char hhmm[8];
  snprintf(hhmm, sizeof(hhmm), "%02d:%02d", tmInfo.tm_hour, tmInfo.tm_min);

  tft_->fillRect(40, 190, 160, 36, COLOR_BG);
  tft_->setTextSize(3);
  tft_->setTextColor(dim565(COLOR_TEXT));
  int16_t x1, y1;
  uint16_t w, h;
  tft_->getTextBounds(hhmm, 0, 0, &x1, &y1, &w, &h);
  tft_->setCursor((240 - (int16_t)w) / 2, 196);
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
  } else if (gState.mode == MODE_WEATHER_CLOCK) {
    time_t now = time(nullptr);
    struct tm tmInfo;
    localtime_r(&now, &tmInfo);
    if (gState.dirtyUi || tmInfo.tm_min != lastMinute_ ||
        millis() - lastClockDraw_ > 30000) {
      drawWeatherClock();
      gState.dirtyUi = false;
    }
  }
}
