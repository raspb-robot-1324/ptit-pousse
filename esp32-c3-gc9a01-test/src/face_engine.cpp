#include "face_engine.h"

#include "app_state.h"
#include <LittleFS.h>
#include <cstring>

static const char *kFacesPath = "/faces.bin";
static const char *kLegacyAnimPath = "/anim.bin";

struct __attribute__((packed)) PackHeader {
  char magic[4];
  uint16_t width;
  uint16_t height;
  uint16_t clipCount;
};

struct __attribute__((packed)) ClipHeader {
  uint8_t exprId;
  uint8_t fps;
  uint16_t frameCount;
};

struct __attribute__((packed)) LegacyAnimHeader {
  char magic[4];
  uint16_t width;
  uint16_t height;
  uint16_t frameCount;
  uint16_t fps;
};

void FaceEngine::begin(Adafruit_GC9A01A *tft) {
  tft_ = tft;
  ready_ = openPack();
  if (!ready_) {
    Serial.println("FaceEngine: no /faces.bin (or legacy anim) — fallback");
    drawFallback();
  } else {
    Serial.printf("FaceEngine: %ux%u, %u clips\n", width_, height_, clipCount_);
    selectClip(expr_);
    scheduleNextIdleBlink();
    blitFrame(0);
    didBlit_ = true;
  }
  forceRedraw();
}

bool FaceEngine::openPack() {
  const char *path = nullptr;
  if (LittleFS.exists(kFacesPath)) path = kFacesPath;
  else if (LittleFS.exists(kLegacyAnimPath)) path = kLegacyAnimPath;
  else return false;

  animFile_ = LittleFS.open(path, "r");
  if (!animFile_) return false;

  char magic[4];
  if (animFile_.read((uint8_t *)magic, 4) != 4) {
    animFile_.close();
    return false;
  }

  if (memcmp(magic, "F565", 4) == 0) {
    PackHeader hdr{};
    memcpy(hdr.magic, magic, 4);
    if (animFile_.read((uint8_t *)&hdr.width, 6) != 6) {
      animFile_.close();
      return false;
    }
    if (hdr.width == 0 || hdr.height == 0 || hdr.clipCount == 0 ||
        hdr.clipCount > kMaxClips) {
      animFile_.close();
      return false;
    }
    width_ = hdr.width;
    height_ = hdr.height;
    clipCount_ = (uint8_t)hdr.clipCount;
    frameBytes_ = (size_t)width_ * height_ * 2;

    uint32_t cursor = 4 + 6;
    for (uint8_t i = 0; i < clipCount_; i++) {
      if (!animFile_.seek(cursor)) {
        animFile_.close();
        return false;
      }
      ClipHeader ch{};
      if (animFile_.read((uint8_t *)&ch, sizeof(ch)) != sizeof(ch)) {
        animFile_.close();
        return false;
      }
      clips_[i].exprId = ch.exprId;
      clips_[i].fps = ch.fps ? ch.fps : 10;
      clips_[i].frameCount = ch.frameCount;
      clips_[i].dataOffset = cursor + sizeof(ch);
      cursor = clips_[i].dataOffset + (uint32_t)ch.frameCount * frameBytes_;
    }
  } else if (memcmp(magic, "R565", 4) == 0) {
    LegacyAnimHeader hdr{};
    memcpy(hdr.magic, magic, 4);
    if (animFile_.read((uint8_t *)&hdr.width, 8) != 8) {
      animFile_.close();
      return false;
    }
    width_ = hdr.width;
    height_ = hdr.height;
    frameBytes_ = (size_t)width_ * height_ * 2;
    clipCount_ = 1;
    clips_[0].exprId = EXPR_IDLE;
    clips_[0].fps = hdr.fps ? hdr.fps : 12;
    clips_[0].frameCount = hdr.frameCount;
    clips_[0].dataOffset = sizeof(LegacyAnimHeader);
  } else {
    animFile_.close();
    return false;
  }

  if (lineBuf_) {
    free(lineBuf_);
    lineBuf_ = nullptr;
  }
  lineBuf_ = (uint16_t *)malloc(width_ * sizeof(uint16_t));
  return lineBuf_ != nullptr;
}

int8_t FaceEngine::findClip(Expression e) const {
  for (uint8_t i = 0; i < clipCount_; i++) {
    if (clips_[i].exprId == (uint8_t)e) return (int8_t)i;
  }
  for (uint8_t i = 0; i < clipCount_; i++) {
    if (clips_[i].exprId == EXPR_IDLE) return (int8_t)i;
  }
  return clipCount_ ? 0 : -1;
}

void FaceEngine::selectClip(Expression e, bool resetFrame) {
  int8_t idx = findClip(e);
  if (idx < 0) return;
  clipIndex_ = idx;
  if (resetFrame) frameIndex_ = 0;
  uint8_t fps = clips_[idx].fps ? clips_[idx].fps : 10;
  frameDelayMs_ = 1000UL / fps;
}

void FaceEngine::scheduleNextIdleBlink() {
  // Natural blink every ~4.5–7.5s
  nextAutoBlinkAt_ = millis() + 4500 + (millis() % 3000);
}

void FaceEngine::setExpression(Expression e) {
  if (e >= EXPR_COUNT) e = EXPR_IDLE;
  expr_ = e;
  autoBlinking_ = false;
  selectClip(e);
  if (e == EXPR_IDLE) scheduleNextIdleBlink();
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
  tft_->setCursor(50, 200);
  tft_->print("uploadfs faces.bin");
}

void FaceEngine::applyBrightnessToLine(uint16_t *line, uint16_t count) const {
  // Scale RGB565 toward black. Image blits ignore COLOR_* so this is how
  // the app brightness slider actually affects the face.
  uint8_t b = gState.brightness;
  if (b >= 100) return;
  if (b < 5) b = 5;  // keep a faint glow instead of full blackout
  for (uint16_t i = 0; i < count; i++) {
    uint16_t c = line[i];
    if (c == 0) continue;
    uint8_t r = (c >> 11) & 0x1F;
    uint8_t g = (c >> 5) & 0x3F;
    uint8_t bl = c & 0x1F;
    r = (uint8_t)((r * b) / 100);
    g = (uint8_t)((g * b) / 100);
    bl = (uint8_t)((bl * b) / 100);
    line[i] = (uint16_t)((r << 11) | (g << 5) | bl);
  }
}

void FaceEngine::blitFrame(uint16_t index) {
  if (!tft_ || !lineBuf_ || !ready_ || !animFile_ || clipIndex_ < 0) return;
  const Clip &clip = clips_[clipIndex_];
  if (clip.frameCount == 0) return;
  if (index >= clip.frameCount) index = 0;

  size_t offset = clip.dataOffset + (size_t)index * frameBytes_;
  if (!animFile_.seek(offset)) return;

  const int16_t x0 = (240 - (int16_t)width_) / 2;
  const int16_t y0 = (240 - (int16_t)height_) / 2;
  const bool bubbleUp =
      gState.chatBubble[0] && millis() <= gState.chatBubbleUntilMs;
  const int16_t skipUntilY = bubbleUp ? CHAT_BUBBLE_RESERVE_Y : 0;

  tft_->startWrite();
  for (uint16_t row = 0; row < height_; row++) {
    size_t got =
        animFile_.read((uint8_t *)lineBuf_, width_ * sizeof(uint16_t));
    if (got != width_ * sizeof(uint16_t)) break;
    // Leave the speech-bubble band alone so the face never covers it
    if (y0 + (int16_t)row < skipUntilY) continue;
    applyBrightnessToLine(lineBuf_, width_);
    tft_->setAddrWindow(x0, y0 + row, width_, 1);
    tft_->writePixels(lineBuf_, width_);
  }
  tft_->endWrite();
}

void FaceEngine::tick() {
  didBlit_ = false;
  if (!tft_ || !ready_ || clipIndex_ < 0) return;

  uint32_t now = millis();
  if (now < holdUntil_) return;

  // While idle (and not manually on Blink), insert a rare natural blink.
  if (expr_ == EXPR_IDLE && !autoBlinking_ && now >= nextAutoBlinkAt_) {
    if (findClip(EXPR_BLINK) >= 0) {
      autoBlinking_ = true;
      selectClip(EXPR_BLINK, true);
    } else {
      scheduleNextIdleBlink();
    }
  }

  if (lastFrameAt_ != 0 && now - lastFrameAt_ < frameDelayMs_) return;
  lastFrameAt_ = now;

  const Clip &clip = clips_[clipIndex_];
  blitFrame(frameIndex_);
  didBlit_ = true;
  frameIndex_++;

  if (frameIndex_ >= clip.frameCount) {
    frameIndex_ = 0;
    if (autoBlinking_) {
      // Finished one blink — back to calm idle
      autoBlinking_ = false;
      selectClip(EXPR_IDLE, true);
      scheduleNextIdleBlink();
    } else if (expr_ == EXPR_BLINK) {
      // Manual blink: hold open eyes ~2s before the next blink
      frameIndex_ = clip.frameCount > 0 ? clip.frameCount - 1 : 0;
      blitFrame(frameIndex_);
      didBlit_ = true;
      holdUntil_ = now + 2000;
    }
  }
}
