#include "wifi_weather.h"

#include "app_state.h"
#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <time.h>

static Preferences prefs;
static WifiWeather *gWifiWeather = nullptr;

void WifiWeather::begin() {
  gWifiWeather = this;
  prefs.begin("face", false);
  gState.wifiSsid = prefs.getString("ssid", "");
  gState.wifiPass = prefs.getString("pass", "");
  gState.tzOffsetMin = prefs.getInt("tz", 0);
  gState.lat = prefs.getFloat("lat", 48.8566f);
  gState.lon = prefs.getFloat("lon", 2.3522f);
  gState.brightness = prefs.getUChar("bright", 80);
  gState.expression = (Expression)prefs.getUChar("expr", EXPR_IDLE);
  gState.mode = (DisplayMode)prefs.getUChar("mode", MODE_FACE);
  gState.useCelsius = prefs.getBool("celsius", true);

  WiFi.mode(WIFI_STA);
  if (gState.wifiSsid.length() > 0) {
    requestConnect();
  }
  applyTimezone();
}

void WifiWeather::requestConnect() { gState.wifiConnectRequested = true; }

void WifiWeather::applyTimezone() {
  int off = gState.tzOffsetMin;
  int hours = off / 60;
  int mins = abs(off % 60);
  char tz[32];
  // POSIX: UTC+2 is written GMT-2
  if (mins == 0) {
    snprintf(tz, sizeof(tz), "UTC%+d", -hours);
  } else {
    snprintf(tz, sizeof(tz), "UTC%+d:%02d", -hours, mins);
  }
  setenv("TZ", tz, 1);
  tzset();
  prefs.putInt("tz", gState.tzOffsetMin);
}

void WifiWeather::tryConnect() {
  if (gState.wifiSsid.isEmpty()) return;
  Serial.printf("WiFi connecting to %s…\n", gState.wifiSsid.c_str());
  prefs.putString("ssid", gState.wifiSsid);
  prefs.putString("pass", gState.wifiPass);
  WiFi.disconnect(true, true);
  delay(100);
  WiFi.begin(gState.wifiSsid.c_str(), gState.wifiPass.c_str());
  gState.wifiConnectRequested = false;
}

void WifiWeather::ensureNtp() {
  if (ntpStarted_) return;
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  ntpStarted_ = true;
  Serial.println("NTP started");
}

bool WifiWeather::fetchWeather() {
  if (WiFi.status() != WL_CONNECTED) return false;

  char url[192];
  snprintf(url, sizeof(url),
           "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f"
           "&current=temperature_2m,weather_code",
           gState.lat, gState.lon);

  HTTPClient http;
  http.setTimeout(8000);
  // Open-Meteo is HTTPS; allow without custom CA for device simplicity
  WiFiClientSecure client;
  client.setInsecure();
  if (!http.begin(client, url)) {
    Serial.println("HTTP begin failed");
    return false;
  }
  int code = http.GET();
  if (code != 200) {
    Serial.printf("Weather HTTP %d\n", code);
    http.end();
    return false;
  }
  String body = http.getString();
  http.end();

  int tIdx = body.indexOf("\"temperature_2m\":");
  int cIdx = body.indexOf("\"weather_code\":");
  if (tIdx < 0 || cIdx < 0) {
    Serial.println("Weather parse miss");
    Serial.println(body.substring(0, 180));
    return false;
  }
  float temp = body.substring(tIdx + 17).toFloat();
  int wcode = body.substring(cIdx + 15).toInt();

  gState.weather.valid = true;
  gState.weather.tempC = temp;
  gState.weather.weatherCode = wcode;
  gState.weather.fetchedAtMs = millis();
  gState.dirtyUi = true;
  Serial.printf("Weather: %.1fC code=%d\n", temp, wcode);
  return true;
}

void WifiWeather::loop() {
  if (gState.wifiConnectRequested) {
    tryConnect();
  }

  bool connected = WiFi.status() == WL_CONNECTED;
  if (connected != gState.wifiConnected) {
    gState.wifiConnected = connected;
    gState.dirtyUi = true;
    if (connected) {
      Serial.printf("WiFi OK %s\n", WiFi.localIP().toString().c_str());
      ensureNtp();
      fetchWeather();
    }
  }

  if (connected) {
    ensureNtp();
    if (millis() - lastNtpCheck_ > 5000) {
      lastNtpCheck_ = millis();
      time_t now = time(nullptr);
      if (now > 1700000000) {
        if (!gState.timeSynced) {
          gState.timeSynced = true;
          gState.dirtyUi = true;
          Serial.println("Time synced");
        }
      }
    }
    if (millis() - lastWeatherAttempt_ > 15UL * 60UL * 1000UL ||
        (!gState.weather.valid && millis() - lastWeatherAttempt_ > 20000)) {
      lastWeatherAttempt_ = millis();
      fetchWeather();
    }
  }

  static uint8_t lastBright = 255;
  static uint8_t lastExpr = 255;
  static uint8_t lastMode = 255;
  if (gState.brightness != lastBright) {
    lastBright = gState.brightness;
    prefs.putUChar("bright", lastBright);
  }
  if ((uint8_t)gState.expression != lastExpr) {
    lastExpr = (uint8_t)gState.expression;
    prefs.putUChar("expr", lastExpr);
  }
  if ((uint8_t)gState.mode != lastMode) {
    lastMode = (uint8_t)gState.mode;
    prefs.putUChar("mode", lastMode);
  }
}

void wifiWeatherSaveGeo() {
  Preferences p;
  p.begin("face", false);
  p.putFloat("lat", gState.lat);
  p.putFloat("lon", gState.lon);
  p.putBool("celsius", gState.useCelsius);
  p.end();
}

void wifiWeatherApplyTimezone() {
  if (gWifiWeather) gWifiWeather->applyTimezone();
}
