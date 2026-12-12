#pragma once

#include "config.h"
#include <Adafruit_GC9A01A.h>
#include <FS.h>

// Plays /anim.bin from LittleFS (R565 RGB565 frames) with writePixels —
// same smooth full-frame path as the original Rive player.
class FaceEngine {
 public:
  void begin(Adafruit_GC9A01A *tft);
  void setExpression(Expression e);
  Expression expression() const { return expr_; }
  void tick();
  void forceRedraw();
  bool ready() const { return ready_; }
  // True if tick() blitted a new frame this call (for FacePeek overlay).
  bool didBlit() const { return didBlit_; }

 private:
  Adafruit_GC9A01A *tft_ = nullptr;
  File animFile_;
  Expression expr_ = EXPR_IDLE;
  bool ready_ = false;
  bool didBlit_ = false;
  uint16_t width_ = 0;
  uint16_t height_ = 0;
  uint16_t frameCount_ = 0;
  uint16_t fps_ = 12;
  uint32_t frameDelayMs_ = 83;
  uint32_t lastFrameAt_ = 0;
  uint16_t frameIndex_ = 0;
  uint16_t *lineBuf_ = nullptr;
  size_t frameBytes_ = 0;

  bool openAnim();
  void blitFrame(uint16_t index);
  void drawFallback();
};
