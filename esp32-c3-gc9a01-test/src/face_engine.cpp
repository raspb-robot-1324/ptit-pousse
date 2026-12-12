#include "face_engine.h"

#include "app_state.h"
#include <LittleFS.h>
#include <cstring>

static const char *kAnimPath = "/anim.bin";

struct __attribute__((packed)) AnimHeader {
  char magic[4];
  uint16_t width;
  uint16_t height;
  uint16_t frameCount;
  uint16_t fps;
};

void FaceEngine::begin(Adafruit_GC9A01A *tft) {
  tft_ = tft;
  ready_ = openAnim();
  if (!ready_) {
    Serial.println("FaceEngine: no /anim.bin — procedural fallback");
    drawFallback();
  } else {
    Serial.printf("FaceEngine: %ux%u, %u frames @ %u fps\n", width_, height_,
                  frameCount_, fps_);
    blitFrame(0);
    didBlit_ = true;
  }
  forceRedraw();
}

bool FaceEngine::openAnim() {
  if (!LittleFS.exists(kAnimPath)) return false;

  animFile_ = LittleFS.open(kAnimPath, "r");
  if (!animFile_) return false;

  AnimHeader hdr{};
  if (animFile_.read((uint8_t *)&hdr, sizeof(hdr)) != sizeof(hdr)) {
    animFile_.close();
    return false;
  }
  if (memcmp(hdr.magic, "R565", 4) != 0 || hdr.width == 0 || hdr.height == 0 ||
      hdr.frameCount == 0) {
    animFile_.close();
    return false;
  }

  width_ = hdr.width;
  height_ = hdr.height;
  frameCount_ = hdr.frameCount;
  fps_ = hdr.fps ? hdr.fps : 12;
  frameDelayMs_ = 1000UL / fps_;
  frameBytes_ = (size_t)width_ * height_ * sizeof(uint16_t);

  if (lineBuf_) {
    free(lineBuf_);
    lineBuf_ = nullptr;
  }
  lineBuf_ = (uint16_t *)malloc(width_ * sizeof(uint16_t));
  return lineBuf_ != nullptr;
}

void FaceEngine::setExpression(Expression e) {
  if (e >= EXPR_COUNT) e = EXPR_IDLE;
  expr_ = e;
  if (e == EXPR_HAPPY || e == EXPR_SURPRISED || e == EXPR_BLINK) {
    frameIndex_ = 0;
  }
  forceRedraw();
}

void FaceEngine::forceRedraw() { lastFrameAt_ = 0; }

void FaceEngine::drawFallback() {
  if (!tft_) return;
  tft_->fillScreen(COLOR_BG);
  tft_->fillRoundRect(70, 90, 40, 28, 14, COLOR_FACE);
  tft_->fillRoundRect(130, 90, 40, 28, 14, COLOR_FACE);
  tft_->fillCircle(120, 150, 8, COLOR_FACE);
  tft_->setTextColor(COLOR_MUTED);
  tft_->setTextSize(1);
  tft_->setCursor(55, 200);
  tft_->print("uploadfs anim.bin");
}

void FaceEngine::blitFrame(uint16_t index) {
  if (!tft_ || !lineBuf_ || !ready_ || !animFile_) return;
  if (index >= frameCount_) index = 0;

  size_t offset = sizeof(AnimHeader) + (size_t)index * frameBytes_;
  if (!animFile_.seek(offset)) return;

  const int16_t x0 = (240 - (int16_t)width_) / 2;
  const int16_t y0 = (240 - (int16_t)height_) / 2;

  tft_->startWrite();
  for (uint16_t row = 0; row < height_; row++) {
    size_t got =
        animFile_.read((uint8_t *)lineBuf_, width_ * sizeof(uint16_t));
    if (got != width_ * sizeof(uint16_t)) break;
    tft_->setAddrWindow(x0, y0 + row, width_, 1);
    tft_->writePixels(lineBuf_, width_);
  }
  tft_->endWrite();
}

void FaceEngine::tick() {
  didBlit_ = false;
  if (!tft_ || !ready_) return;

  uint32_t now = millis();
  uint32_t delayMs = frameDelayMs_;
  if (expr_ == EXPR_SLEEPY) delayMs = frameDelayMs_ * 2;
  if (expr_ == EXPR_TALK) delayMs = (frameDelayMs_ * 3) / 4;

  if (lastFrameAt_ != 0 && now - lastFrameAt_ < delayMs) return;
  lastFrameAt_ = now;

  blitFrame(frameIndex_);
  didBlit_ = true;
  frameIndex_++;
  if (frameIndex_ >= frameCount_) frameIndex_ = 0;
}
