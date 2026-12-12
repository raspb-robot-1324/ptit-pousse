#include "face_engine.h"

#include "app_state.h"
#include <math.h>

void FaceEngine::begin(Adafruit_GC9A01A *tft) {
  tft_ = tft;
  animStart_ = millis();
  nextBlinkAt_ = millis() + 2500;
  forceRedraw();
}

void FaceEngine::setExpression(Expression e) {
  if (e >= EXPR_COUNT) e = EXPR_IDLE;
  expr_ = e;
  animStart_ = millis();
  blinkShut_ = false;
  forceRedraw();
}

void FaceEngine::forceRedraw() { lastDraw_ = 0; }

uint16_t FaceEngine::faceColor() const {
  // Dim with brightness (simple scale toward black)
  uint8_t b = gState.brightness;
  if (b >= 95) return COLOR_FACE;
  if (b < 15) return COLOR_FACE_DIM;
  // Approximate: keep green-ish
  return (b > 50) ? COLOR_FACE : COLOR_FACE_DIM;
}

void FaceEngine::drawPill(int16_t cx, int16_t cy, int16_t w, int16_t h,
                          uint16_t color) {
  if (w < 2) w = 2;
  if (h < 2) h = 2;
  int16_t x = cx - w / 2;
  int16_t y = cy - h / 2;
  int16_t r = h / 2;
  tft_->fillRoundRect(x, y, w, h, r, color);
}

void FaceEngine::drawRoundEye(int16_t cx, int16_t cy, int16_t r,
                              uint16_t color) {
  tft_->drawCircle(cx, cy, r, color);
  tft_->drawCircle(cx, cy, r - 1, color);
  // flat bottom cut like the Rive open-eye style
  tft_->fillRect(cx - r, cy + r / 3, r * 2 + 1, r, COLOR_BG);
  tft_->drawCircle(cx, cy, r, color);
}

void FaceEngine::tick() {
  if (!tft_) return;
  uint32_t now = millis();
  if (now - lastDraw_ < 33) return;  // ~30 fps max
  lastDraw_ = now;

  float t = (now - animStart_) / 1000.0f;
  drawFrame(t);
}

void FaceEngine::drawFrame(float t) {
  const int16_t cx = 120;
  const int16_t cy = 120;
  const uint16_t col = faceColor();

  tft_->fillScreen(COLOR_BG);

  // breathe scale
  float breathePeriod = (expr_ == EXPR_SLEEPY) ? 3.2f : 2.0f;
  float breathe = 1.0f + 0.06f * sinf(t * (2.0f * 3.14159f / breathePeriod));
  if (expr_ == EXPR_SLEEPY) breathe = 1.0f + 0.04f * sinf(t * 1.2f);

  // scheduled blink for idle/happy
  if (expr_ == EXPR_IDLE || expr_ == EXPR_HAPPY) {
    if (!blinkShut_ && millis() >= nextBlinkAt_) {
      blinkShut_ = true;
      animStart_ = millis();  // reuse for blink timing window
      t = 0;
    }
    if (blinkShut_) {
      float bt = (millis() - animStart_) / 1000.0f;
      if (bt > 0.18f) {
        blinkShut_ = false;
        nextBlinkAt_ = millis() + 2200 + (millis() % 1800);
      }
    }
  }

  int16_t eyeY = cy - 18;
  int16_t eyeSpread = 38;
  int16_t leftX = cx - eyeSpread;
  int16_t rightX = cx + eyeSpread;

  int16_t eyeW = (int16_t)(52 * breathe);
  int16_t eyeH = (int16_t)(14 * breathe);

  bool forceBlink = (expr_ == EXPR_BLINK) || blinkShut_;
  if (expr_ == EXPR_BLINK) {
    // loop blink every ~1.4s
    float cycle = fmodf(t, 1.4f);
    forceBlink = (cycle < 0.2f);
  }

  if (expr_ == EXPR_SURPRISED) {
    int16_t r = (int16_t)(22 * breathe);
    drawRoundEye(leftX, eyeY, r, col);
    drawRoundEye(rightX, eyeY, r, col);
  } else if (expr_ == EXPR_SLEEPY) {
    // half lids: thinner pills lower
    eyeH = (int16_t)(8 * breathe);
    eyeY += 6;
    drawPill(leftX, eyeY, eyeW, eyeH, col);
    drawPill(rightX, eyeY, eyeW, eyeH, col);
  } else if (forceBlink) {
    eyeH = 4;
    drawPill(leftX, eyeY, eyeW, eyeH, col);
    drawPill(rightX, eyeY, eyeW, eyeH, col);
  } else {
    drawPill(leftX, eyeY, eyeW, eyeH, col);
    drawPill(rightX, eyeY, eyeW, eyeH, col);
  }

  // mouth / nose
  int16_t mouthY = cy + 36;
  if (expr_ == EXPR_HAPPY) {
    // curved smile via arcs of small circles
    for (int i = -18; i <= 18; i += 3) {
      int16_t y = mouthY - (int16_t)(0.035f * (i * i));
      tft_->fillCircle(cx + i, y, 3, col);
    }
  } else if (expr_ == EXPR_TALK) {
    float bob = fabsf(sinf(t * 10.0f));
    int16_t mh = 6 + (int16_t)(bob * 14);
    tft_->fillRoundRect(cx - 10, mouthY - mh / 2, 20, mh, 6, col);
  } else if (expr_ == EXPR_SURPRISED) {
    tft_->drawCircle(cx, mouthY, 10, col);
    tft_->drawCircle(cx, mouthY, 9, col);
  } else if (expr_ == EXPR_SLEEPY) {
    // small flat mouth
    drawPill(cx, mouthY + 4, 16, 5, col);
  } else {
    // default dot
    int16_t r = (int16_t)(7 * breathe);
    tft_->fillCircle(cx, mouthY, r, col);
  }
}
