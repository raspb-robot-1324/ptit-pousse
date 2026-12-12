#pragma once

#include "config.h"
#include <Adafruit_GC9A01A.h>
#include <Adafruit_GFX.h>

class FaceEngine {
 public:
  void begin(Adafruit_GC9A01A *tft);
  void setExpression(Expression e);
  Expression expression() const { return expr_; }
  void tick();  // call every loop; redraws when needed
  void forceRedraw();

  // Optional overlay drawn into the same offscreen buffer before blit
  // (e.g. FacePeek clock). Called after face geometry, before push.
  using OverlayFn = void (*)(GFXcanvas16 *canvas);
  void setOverlay(OverlayFn fn) { overlay_ = fn; }

 private:
  Adafruit_GC9A01A *tft_ = nullptr;
  GFXcanvas16 *canvas_ = nullptr;
  Expression expr_ = EXPR_IDLE;
  uint32_t animStart_ = 0;
  uint32_t lastDraw_ = 0;
  uint32_t blinkStart_ = 0;
  uint32_t nextBlinkAt_ = 0;
  bool blinking_ = false;
  OverlayFn overlay_ = nullptr;

  void drawFrame(float t);
  void drawPill(int16_t cx, int16_t cy, int16_t w, int16_t h, uint16_t color);
  void drawOpenEye(int16_t cx, int16_t cy, int16_t rx, int16_t ry,
                   uint16_t color);
  void drawRingEye(int16_t cx, int16_t cy, int16_t r, uint16_t color);
  void drawSmile(int16_t cx, int16_t cy, int16_t halfW, uint16_t color);
  void drawArcMouth(int16_t cx, int16_t cy, int16_t r, uint16_t color);
  uint16_t faceColor() const;
  float blinkAmount(float t) const;  // 0 open .. 1 fully shut
};
