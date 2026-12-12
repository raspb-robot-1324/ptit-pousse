#include "ble_service.h"

#include "app_state.h"
#include "wifi_weather.h"
#include <NimBLEDevice.h>
#include <WiFi.h>

static BleService::ModeCb gOnChange;
static NimBLECharacteristic *statusChar = nullptr;

static void fireChange() {
  gState.dirtyUi = true;
  if (gOnChange) gOnChange();
}

static void startAdvertising() {
  NimBLEDevice::startAdvertising();
}

// NimBLE-Arduino 2.x callbacks take NimBLEConnInfo&
class ModeCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.empty()) return;
    uint8_t m = (uint8_t)v[0];
    if (m >= MODE_COUNT) m = MODE_FACE;
    gState.mode = (DisplayMode)m;
    fireChange();
  }
};

class ExprCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.empty()) return;
    uint8_t e = (uint8_t)v[0];
    if (e >= EXPR_COUNT) e = EXPR_IDLE;
    gState.expression = (Expression)e;
    fireChange();
  }
};

class BrightCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.empty()) return;
    uint8_t b = (uint8_t)v[0];
    if (b > 100) b = 100;
    gState.brightness = b;
    gState.dirtyUi = true;
    fireChange();
  }
};

class TzCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.size() < 2) return;
    int16_t off = (int16_t)((uint8_t)v[0] | ((uint8_t)v[1] << 8));
    gState.tzOffsetMin = off;
    wifiWeatherApplyTimezone();
    fireChange();
  }
};

class GeoCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.size() < 8) return;
    float lat, lon;
    memcpy(&lat, v.data(), 4);
    memcpy(&lon, v.data() + 4, 4);
    gState.lat = lat;
    gState.lon = lon;
    wifiWeatherSaveGeo();
    fireChange();
  }
};

class SsidCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    gState.wifiSsid = String(c->getValue().c_str());
    Serial.printf("BLE SSID set (%u chars)\n", gState.wifiSsid.length());
  }
};

class PassCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    gState.wifiPass = String(c->getValue().c_str());
    gState.wifiConnectRequested = true;
    Serial.println("BLE WiFi pass set → connect");
    fireChange();
  }
};

class TempUnitCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    if (v.empty()) return;
    gState.useCelsius = (v[0] != 0);
    wifiWeatherSaveGeo();
    fireChange();
  }
};

class ChatCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo & /*conn*/) override {
    std::string v = c->getValue();
    size_t n = v.size();
    if (n > CHAT_BUBBLE_MAX) n = CHAT_BUBBLE_MAX;
    memcpy(gState.chatBubble, v.data(), n);
    gState.chatBubble[n] = '\0';
    // Strip non-printable for the tiny font
    for (size_t i = 0; i < n; i++) {
      char ch = gState.chatBubble[i];
      if (ch < 32 || ch == 127) gState.chatBubble[i] = ' ';
    }
    gState.chatBubbleUntilMs = millis() + CHAT_BUBBLE_MS;
    gState.chatBubbleFresh = true;
    gState.expression = EXPR_TALK;
    gState.mode = MODE_FACE;
    fireChange();
    Serial.printf("Chat bubble (%u chars)\n", (unsigned)n);
  }
};

class ServerCallbacks : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer * /*s*/, NimBLEConnInfo & /*conn*/) override {
    Serial.println("BLE connected");
  }
  void onDisconnect(NimBLEServer * /*s*/, NimBLEConnInfo & /*conn*/,
                    int /*reason*/) override {
    Serial.println("BLE disconnected — advertising");
    startAdvertising();
  }
};

void BleService::begin(ModeCb onChange) {
  onChange_ = onChange;
  gOnChange = onChange;

  NimBLEDevice::init(DEVICE_NAME);
  // 2.x: power is dBm integer, not esp_power_level_t
  NimBLEDevice::setPower(9);

  NimBLEServer *server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCallbacks());
  server->advertiseOnDisconnect(true);

  NimBLEService *svc = server->createService(BLE_SERVICE_UUID);

  auto *modeChar = svc->createCharacteristic(
      BLE_CHAR_MODE, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  modeChar->setCallbacks(new ModeCallbacks());
  uint8_t modeVal = (uint8_t)gState.mode;
  modeChar->setValue(&modeVal, 1);

  auto *exprChar = svc->createCharacteristic(
      BLE_CHAR_EXPRESSION, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  exprChar->setCallbacks(new ExprCallbacks());
  uint8_t exprVal = (uint8_t)gState.expression;
  exprChar->setValue(&exprVal, 1);

  auto *brightChar = svc->createCharacteristic(
      BLE_CHAR_BRIGHTNESS, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  brightChar->setCallbacks(new BrightCallbacks());
  brightChar->setValue(&gState.brightness, 1);

  auto *tzChar = svc->createCharacteristic(
      BLE_CHAR_TZ_OFFSET, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  tzChar->setCallbacks(new TzCallbacks());
  uint8_t tzBuf[2] = {(uint8_t)(gState.tzOffsetMin & 0xff),
                      (uint8_t)((gState.tzOffsetMin >> 8) & 0xff)};
  tzChar->setValue(tzBuf, 2);

  auto *geoChar = svc->createCharacteristic(
      BLE_CHAR_GEO, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  geoChar->setCallbacks(new GeoCallbacks());
  uint8_t geoBuf[8];
  memcpy(geoBuf, &gState.lat, 4);
  memcpy(geoBuf + 4, &gState.lon, 4);
  geoChar->setValue(geoBuf, 8);

  auto *ssidChar =
      svc->createCharacteristic(BLE_CHAR_WIFI_SSID, NIMBLE_PROPERTY::WRITE);
  ssidChar->setCallbacks(new SsidCallbacks());

  auto *passChar =
      svc->createCharacteristic(BLE_CHAR_WIFI_PASS, NIMBLE_PROPERTY::WRITE);
  passChar->setCallbacks(new PassCallbacks());

  auto *tempChar = svc->createCharacteristic(
      BLE_CHAR_TEMP_UNIT, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE);
  tempChar->setCallbacks(new TempUnitCallbacks());
  uint8_t cu = gState.useCelsius ? 1 : 0;
  tempChar->setValue(&cu, 1);

  statusChar = svc->createCharacteristic(
      BLE_CHAR_STATUS, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
  statusChar->setValue("{}");

  auto *chatChar =
      svc->createCharacteristic(BLE_CHAR_CHAT, NIMBLE_PROPERTY::WRITE);
  chatChar->setCallbacks(new ChatCallbacks());

  // Services start with the server in NimBLE 2.x — no svc->start() needed.

  NimBLEAdvertising *adv = NimBLEDevice::getAdvertising();
  adv->setName(DEVICE_NAME);
  adv->addServiceUUID(BLE_SERVICE_UUID);
  adv->enableScanResponse(true);
  startAdvertising();
  Serial.println("BLE advertising as FaceDisplay");
}

void BleService::notifyStatus() {
  if (!statusChar) return;
  char ip[20] = "";
  if (gState.wifiConnected) {
    strncpy(ip, WiFi.localIP().toString().c_str(), sizeof(ip) - 1);
  }
  int age = gState.weather.valid
                ? (int)((millis() - gState.weather.fetchedAtMs) / 1000)
                : -1;
  char buf[192];
  snprintf(buf, sizeof(buf),
           "{\"mode\":%u,\"expr\":%u,\"bright\":%u,\"wifi\":%s,\"ip\":\"%s\","
           "\"rssi\":%d,\"time\":%s,\"wAge\":%d,\"temp\":%.1f,\"wCode\":%d}",
           (unsigned)gState.mode, (unsigned)gState.expression,
           (unsigned)gState.brightness, gState.wifiConnected ? "true" : "false",
           ip, gState.wifiConnected ? WiFi.RSSI() : 0,
           gState.timeSynced ? "true" : "false", age,
           gState.weather.valid ? gState.weather.tempC : 0.0f,
           gState.weather.valid ? gState.weather.weatherCode : -1);
  statusChar->setValue(buf);
  statusChar->notify();
}

void BleService::loop() {
  if (millis() - lastStatus_ > 5000) {
    lastStatus_ = millis();
    notifyStatus();
  }
}
