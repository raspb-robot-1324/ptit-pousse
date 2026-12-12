#pragma once

#include "config.h"
#include <Adafruit_GC9A01A.h>
#include <FS.h>

// Plays data/faces.bin (F565 multi-clip) from LittleFS — one writePixels
// blit per frame for smooth image playback.
class FaceEngine {
 public:
  void begin(Adafruit_GC9A01A *tft);
  void setExpression(Expression e);
  Expression expression() const { return expr_; }
  void tick();
  void forceRedraw();
  bool ready() const { return ready_; }
  bool didBlit() const { return didBlit_; }

 private:
  static constexpr uint8_t kMaxClips = 8;

  struct Clip {
    uint32_t dataOffset = 0;
    uint16_t frameCount = 0;
    uint8_t fps = 10;
    uint8_t exprId = 0;
  };

  Adafruit_GC9A01A *tft_ = nullptr;
  File animFile_;
  Expression expr_ = EXPR_IDLE;
  bool ready_ = false;
  bool didBlit_ = false;
  uint16_t width_ = 0;
  uint16_t height_ = 0;
  uint8_t clipCount_ = 0;
  Clip clips_[kMaxClips]{};
  int8_t clipIndex_ = -1;
  uint32_t frameDelayMs_ = 100;
  uint32_t lastFrameAt_ = 0;
  uint16_t frameIndex_ = 0;
  uint16_t *lineBuf_ = nullptr;
  size_t frameBytes_ = 0;

  // Idle: rare natural blink (play blink clip once, then resume idle)
  bool autoBlinking_ = false;
  uint32_t nextAutoBlinkAt_ = 0;
  uint32_t holdUntil_ = 0;  // pause playback (manual blink open hold)

  bool openPack();
  int8_t findClip(Expression e) const;
  void selectClip(Expression e, bool resetFrame = true);
  void blitFrame(uint16_t index);
  void applyBrightnessToLine(uint16_t *line, uint16_t count) const;
  void drawFallback();
  void scheduleNextIdleBlink();
};
