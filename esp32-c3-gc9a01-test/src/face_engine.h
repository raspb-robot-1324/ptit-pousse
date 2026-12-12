#pragma once

#include "config.h"
#include <Adafruit_GC9A01A.h>

class FaceEngine {
 public:
  void begin(Adafruit_GC9A01A *tft);
  void setExpression(Expression e);
  Expression expression() const { return expr_; }
  void tick();
  void forceRedraw();

 private:
  Adafruit_GC9A01A *tft_ = nullptr;
  Expression expr_ = EXPR_IDLE;
  uint32_t animStart_ = 0;
  uint32_t lastDraw_ = 0;
  uint32_t blinkStart_ = 0;
  uint32_t nextBlinkAt_ = 0;
  bool blinking_ = false;

  void drawFrame(float t);
  void drawPill(int16_t cx, int16_t cy, int16_t w, int16_t h, uint16_t color);
  void drawOpenEye(int16_t cx, int16_t cy, int16_t rx, int16_t ry,
                   uint16_t color);
  void drawRingEye(int16_t cx, int16_t cy, int16_t r, uint16_t color);
  void drawSmile(int16_t cx, int16_t cy, int16_t halfW, uint16_t color);
  uint16_t faceColor() const;
  float blinkAmount() const;
};
