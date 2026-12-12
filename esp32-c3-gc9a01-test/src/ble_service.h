#pragma once

#include <Arduino.h>
#include <functional>

class BleService {
 public:
  using ModeCb = std::function<void()>;

  void begin(ModeCb onChange);
  void loop();
  void notifyStatus();

 private:
  ModeCb onChange_;
  uint32_t lastStatus_ = 0;
  bool deviceConnected_ = false;
};
