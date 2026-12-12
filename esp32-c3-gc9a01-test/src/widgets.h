#pragma once

#include "config.h"
#include <Adafruit_GC9A01A.h>

class Widgets {
 public:
  void begin(Adafruit_GC9A01A *tft);
  void drawClock();
  void drawWeather();
  void drawFacePeekChip();  // small HH:MM overlay at bottom
  void tick();              // redraw clock/weather when mode needs it

 private:
  Adafruit_GC9A01A *tft_ = nullptr;
  uint32_t lastClockDraw_ = 0;
  int lastMinute_ = -1;

  void centeredText(const char *msg, int16_t y, uint8_t size, uint16_t color);
  const char *weatherLabel(int code) const;
  void drawWeatherIcon(int code, int16_t cx, int16_t cy);
};
