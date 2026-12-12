#include "face_engine.h"

#include "app_state.h"
#include <math.h>

#ifndef PI
#define PI 3.14159265f
#endif

void FaceEngine::begin(Adafruit_GC9A01A *tft) {
  tft_ = tft;
  animStart_ = millis();
  nextBlinkAt_ = millis() + 2800;
  forceRedraw();
}

void FaceEngine::setExpression(Expression e) {
  if (e >= EXPR_COUNT) e = EXPR_IDLE;
  expr_ = e;
  animStart_ = millis();
  blinking_ = false;
  forceRedraw();
}

void FaceEngine::forceRedraw() { lastDraw_ = 0; }

uint16_t FaceEngine::faceColor() const {
  uint8_t b = gState.brightness;
  if (b >= 85) return COLOR_FACE;
  if (b < 25) return COLOR_FACE_DIM;
  return (b > 50) ? COLOR_FACE : COLOR_FACE_DIM;
}

void FaceEngine::drawPill(int16_t cx, int16_t cy, int16_t w, int16_t h,
                          uint16_t color) {
  if (w < 2) w = 2;
  if (h < 2) h = 2;
  int16_t x = cx - w / 2;
  int16_t y = cy - h / 2;
  int16_t r = (h < w ? h : w) / 2;
  tft_->fillRoundRect(x, y, w, h, r, color);
}

void FaceEngine::drawOpenEye(int16_t cx, int16_t cy, int16_t rx, int16_t ry,
                             uint16_t color) {
  drawPill(cx, cy, rx * 2, ry * 2, color);
}

void FaceEngine::drawRingEye(int16_t cx, int16_t cy, int16_t r,
                             uint16_t color) {
  for (int i = 0; i < 4; i++) {
    tft_->drawCircle(cx, cy, r - i, color);
  }
  tft_->fillRect(cx - r - 1, cy + r / 3, r * 2 + 3, r + 2, COLOR_BG);
  tft_->drawCircle(cx, cy, r, color);
  tft_->drawCircle(cx, cy, r - 1, color);
}

void FaceEngine::drawSmile(int16_t cx, int16_t cy, int16_t halfW,
                           uint16_t color) {
  for (int i = -halfW; i <= halfW; i++) {
    int16_t y = cy - (int16_t)(0.028f * (i * i));
    tft_->fillCircle(cx + i, y, 2, color);
  }
}

float FaceEngine::blinkAmount() const {
  if (expr_ == EXPR_BLINK) {
    float cycle = fmodf((millis() - animStart_) / 1000.0f, 1.6f);
    if (cycle < 0.12f) return cycle / 0.12f;
    if (cycle < 0.22f) return 1.0f;
    if (cycle < 0.34f) return 1.0f - (cycle - 0.22f) / 0.12f;
    return 0.0f;
  }
  if (!blinking_) return 0.0f;
  float bt = (millis() - blinkStart_) / 1000.0f;
  if (bt < 0.10f) return bt / 0.10f;
  if (bt < 0.16f) return 1.0f;
  if (bt < 0.28f) return 1.0f - (bt - 0.16f) / 0.12f;
  return 0.0f;
}

void FaceEngine::tick() {
  if (!tft_) return;
  uint32_t now = millis();
  // ~15 fps — fewer full redraws = less SPI flicker on GC9A01
  if (now - lastDraw_ < 66) return;
  lastDraw_ = now;

  float t = (now - animStart_) / 1000.0f;

  if (expr_ == EXPR_IDLE || expr_ == EXPR_HAPPY || expr_ == EXPR_TALK) {
    if (!blinking_ && now >= nextBlinkAt_) {
      blinking_ = true;
      blinkStart_ = now;
    }
    if (blinking_ && (now - blinkStart_) > 300) {
      blinking_ = false;
      nextBlinkAt_ = now + 2400 + (now % 2200);
    }
  }

  drawFrame(t);
}

void FaceEngine::drawFrame(float t) {
  const int16_t cx = 120;
  const int16_t cy = 112;
  const uint16_t col = faceColor();

  // Clear face band only (not the whole round panel) — avoids blanking the
  // bezel and cuts SPI traffic vs fillScreen. No 112KB framebuffer needed.
  tft_->fillRect(20, 40, 200, 175, COLOR_BG);

  float breathePeriod = (expr_ == EXPR_SLEEPY) ? 3.6f : 2.4f;
  float breathe = 1.0f + 0.035f * sinf(t * (2.0f * PI / breathePeriod));

  float gaze = 0.0f;
  if (expr_ == EXPR_IDLE) {
    gaze = 5.0f * sinf(t * 0.55f);
  }

  int16_t eyeY = cy - 16;
  int16_t eyeSpread = 40;
  int16_t leftX = cx - eyeSpread + (int16_t)gaze;
  int16_t rightX = cx + eyeSpread + (int16_t)gaze;

  float shut = blinkAmount();
  if (expr_ == EXPR_SLEEPY) shut = 0.72f + 0.08f * sinf(t * 1.1f);

  int16_t mouthY = cy + 42;

  if (expr_ == EXPR_SURPRISED) {
    int16_t r = (int16_t)(26 * breathe);
    if (shut > 0.05f) {
      int16_t h = (int16_t)((1.0f - shut) * r * 2);
      if (h < 4) h = 4;
      drawPill(leftX, eyeY, r * 2, h, col);
      drawPill(rightX, eyeY, r * 2, h, col);
    } else {
      drawRingEye(leftX, eyeY, r, col);
      drawRingEye(rightX, eyeY, r, col);
    }
    tft_->drawCircle(cx, mouthY, 12, col);
    tft_->drawCircle(cx, mouthY, 11, col);
    tft_->drawCircle(cx, mouthY, 10, col);
  } else if (expr_ == EXPR_HAPPY) {
    float open = 1.0f - shut;
    int16_t eyeW = (int16_t)(48 * breathe);
    int16_t eyeH = (int16_t)((6 + 10 * open) * breathe);
    if (eyeH < 4) eyeH = 4;
    drawPill(leftX, eyeY + 2, eyeW, eyeH, col);
    drawPill(rightX, eyeY + 2, eyeW, eyeH, col);
    drawPill(leftX, eyeY - 6, (int16_t)(eyeW * 0.7f), 5, col);
    drawPill(rightX, eyeY - 6, (int16_t)(eyeW * 0.7f), 5, col);
    drawSmile(cx, mouthY + 2, 22, col);
  } else if (expr_ == EXPR_SLEEPY) {
    int16_t eyeW = (int16_t)(50 * breathe);
    int16_t eyeH = (int16_t)(7 * breathe);
    drawPill(leftX, eyeY + 8, eyeW, eyeH, col);
    drawPill(rightX, eyeY + 8, eyeW, eyeH, col);
    drawPill(cx, mouthY + 6, 18, 5, col);
  } else if (expr_ == EXPR_TALK) {
    float open = 1.0f - shut;
    int16_t rx = (int16_t)(22 * breathe);
    int16_t ry = (int16_t)((18 * open + 3) * breathe);
    if (ry < 4) ry = 4;
    drawOpenEye(leftX, eyeY, rx, ry, col);
    drawOpenEye(rightX, eyeY, rx, ry, col);
    float bob = 0.5f + 0.5f * sinf(t * 9.0f);
    int16_t mh = 8 + (int16_t)(bob * 16);
    tft_->fillRoundRect(cx - 12, mouthY - mh / 2, 24, mh, 8, col);
  } else {
    float open = 1.0f - shut;
    int16_t rx = (int16_t)(24 * breathe);
    int16_t ry = (int16_t)((4 + 18 * open) * breathe);
    if (ry < 4) ry = 4;
    drawOpenEye(leftX, eyeY, rx, ry, col);
    drawOpenEye(rightX, eyeY, rx, ry, col);
    int16_t mr = (int16_t)(8 * breathe);
    tft_->fillCircle(cx, mouthY, mr, col);
  }
}
