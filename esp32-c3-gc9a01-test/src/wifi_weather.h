#pragma once

#include <Arduino.h>

class WifiWeather {
 public:
  void begin();
  void loop();  // reconnect, NTP, periodic weather
  void requestConnect();  // after SSID/pass written
  void applyTimezone();
  bool fetchWeather();

 private:
  uint32_t lastWeatherAttempt_ = 0;
  uint32_t lastNtpCheck_ = 0;
  bool ntpStarted_ = false;

  void tryConnect();
  void ensureNtp();
};

void wifiWeatherSaveGeo();
void wifiWeatherApplyTimezone();  // for BLE tz writes
