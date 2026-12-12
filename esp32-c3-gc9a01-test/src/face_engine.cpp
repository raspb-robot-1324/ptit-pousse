#include "face_engine.h"

#include "app_state.h"
#include <math.h>

#ifndef PI
#define PI 3.14159265f
#endif

void FaceEngine::begin(Adafruit_GC9A01A *tft) {
  tft_ = tft;
  // Offscreen buffer avoids mid-frame flash from fillScreen on SPI LCDs.
  // 240x240 RGB565 ≈ 112 KB — fits ESP32-C3 with headroom for BLE/Wi‑Fi.
  if (!canvas_) {
    canvas_ = new GFXcanvas16(240, 240);
  }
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
  canvas_->fillRoundRect(x, y, w, h, r, color);
}

void FaceEngine::drawOpenEye(int16_t cx, int16_t cy, int16_t rx, int16_t ry,
                             uint16_t color) {
  // Soft filled oval — matches the Rive mint open-eye mass
  drawPill(cx, cy, rx * 2, ry * 2, color);
}

void FaceEngine::drawRingEye(int16_t cx, int16_t cy, int16_t r,
                             uint16_t color) {
  // Thick ring with a soft flat bottom (classic open-eye cut)
  for (int i = 0; i < 4; i++) {
    canvas_->drawCircle(cx, cy, r - i, color);
  }
  canvas_->fillRect(cx - r - 1, cy + r / 3, r * 2 + 3, r + 2, COLOR_BG);
  // re-draw lower arc stubs so the cut looks intentional
  canvas_->drawCircle(cx, cy, r, color);
  canvas_->drawCircle(cx, cy, r - 1, color);
}

void FaceEngine::drawSmile(int16_t cx, int16_t cy, int16_t halfW,
                           uint16_t color) {
  for (int i = -halfW; i <= halfW; i++) {
    int16_t y = cy - (int16_t)(0.028f * (i * i));
    canvas_->fillCircle(cx + i, y, 2, color);
  }
}

void FaceEngine::drawArcMouth(int16_t cx, int16_t cy, int16_t r,
                              uint16_t color) {
  for (int a = 20; a <= 160; a += 4) {
    float rad = a * (PI / 180.0f);
    int16_t x = cx + (int16_t)(cosf(rad) * r);
    int16_t y = cy + (int16_t)(sinf(rad) * r);
    canvas_->fillCircle(x, y, 2, color);
  }
}

float FaceEngine::blinkAmount(float /*t*/) const {
  if (expr_ == EXPR_BLINK) {
    float cycle = fmodf((millis() - animStart_) / 1000.0f, 1.6f);
    if (cycle < 0.12f) return cycle / 0.12f;           // close
    if (cycle < 0.22f) return 1.0f;                      // shut
    if (cycle < 0.34f) return 1.0f - (cycle - 0.22f) / 0.12f;  // open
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
  if (!tft_ || !canvas_) return;
  uint32_t now = millis();
  // ~20 fps — smoother SPI push, less flash than 30+ full clears
  if (now - lastDraw_ < 50) return;
  lastDraw_ = now;

  float t = (now - animStart_) / 1000.0f;

  // Natural blink schedule (idle / happy / talk)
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

  canvas_->fillScreen(COLOR_BG);

  // Gentle breathe — amplitude kept small so it doesn't jitter
  float breathePeriod = (expr_ == EXPR_SLEEPY) ? 3.6f : 2.4f;
  float breathe =
      1.0f + 0.035f * sinf(t * (2.0f * PI / breathePeriod));

  // Soft gaze wander (idle only)
  float gaze = 0.0f;
  if (expr_ == EXPR_IDLE) {
    gaze = 5.0f * sinf(t * 0.55f);
  }

  int16_t eyeY = cy - 16;
  int16_t eyeSpread = 40;
  int16_t leftX = cx - eyeSpread + (int16_t)gaze;
  int16_t rightX = cx + eyeSpread + (int16_t)gaze;

  float shut = blinkAmount(t);
  if (expr_ == EXPR_SLEEPY) shut = 0.72f + 0.08f * sinf(t * 1.1f);

  int16_t mouthY = cy + 42;

  if (expr_ == EXPR_SURPRISED) {
    int16_t r = (int16_t)(26 * breathe);
    // slight vertical squash when "blink" amount present
    if (shut > 0.05f) {
      int16_t h = (int16_t)((1.0f - shut) * r * 2);
      if (h < 4) h = 4;
      drawPill(leftX, eyeY, r * 2, h, col);
      drawPill(rightX, eyeY, r * 2, h, col);
    } else {
      drawRingEye(leftX, eyeY, r, col);
      drawRingEye(rightX, eyeY, r, col);
    }
    canvas_->drawCircle(cx, mouthY, 12, col);
    canvas_->drawCircle(cx, mouthY, 11, col);
    canvas_->drawCircle(cx, mouthY, 10, col);
  } else if (expr_ == EXPR_HAPPY) {
    // Happy: soft closed-crescent eyes + smile
    float open = 1.0f - shut;
    int16_t eyeW = (int16_t)(48 * breathe);
    int16_t eyeH = (int16_t)((6 + 10 * open) * breathe);
    if (eyeH < 4) eyeH = 4;
    // upward-tilted lids via two offset pills
    drawPill(leftX, eyeY + 2, eyeW, eyeH, col);
    drawPill(rightX, eyeY + 2, eyeW, eyeH, col);
    // tiny upper highlight arc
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
    canvas_->fillRoundRect(cx - 12, mouthY - mh / 2, 24, mh, 8, col);
  } else {
    // IDLE / BLINK — soft oval eyes morphing to lids
    float open = 1.0f - shut;
    int16_t rx = (int16_t)(24 * breathe);
    int16_t ry = (int16_t)((4 + 18 * open) * breathe);
    if (ry < 4) ry = 4;
    drawOpenEye(leftX, eyeY, rx, ry, col);
    drawOpenEye(rightX, eyeY, rx, ry, col);
    // mouth: soft mint dot that breathes gently
    int16_t mr = (int16_t)(8 * breathe);
    canvas_->fillCircle(cx, mouthY, mr, col);
  }

  if (overlay_) overlay_(canvas_);

  // Single DMA-friendly push — no progressive flash
  tft_->drawRGBBitmap(0, 0, canvas_->getBuffer(), 240, 240);
}
