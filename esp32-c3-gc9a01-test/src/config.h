#pragma once

#include <Arduino.h>

// GC9A01 wiring (ESP32-C3 SuperMini)
#define TFT_SCLK 4
#define TFT_MOSI 6
#define TFT_CS 7
#define TFT_DC 5
#define TFT_RST 3
// #define TFT_BL 10

#define DEVICE_NAME "FaceDisplay"

// Mint-green accent (RGB565) — matches the Rive face genre
#define COLOR_FACE 0x9E13  // ~#99D98C
#define COLOR_FACE_DIM 0x4C89
#define COLOR_BG 0x0000
#define COLOR_TEXT 0x9E13
#define COLOR_MUTED 0x5ACB

enum DisplayMode : uint8_t {
  MODE_FACE = 0,
  MODE_CLOCK = 1,
  MODE_WEATHER = 2,
  MODE_FACE_PEEK = 3,
  MODE_WEATHER_CLOCK = 4,
  MODE_COUNT = 5,
};

enum Expression : uint8_t {
  EXPR_IDLE = 0,
  EXPR_BLINK = 1,
  EXPR_HAPPY = 2,
  EXPR_SLEEPY = 3,
  EXPR_TALK = 4,
  EXPR_SURPRISED = 5,
  EXPR_REFILL = 6,  // reservoir needs refilling
  EXPR_COUNT = 7,
};

// BLE UUIDs (128-bit custom, hex only)
#define BLE_SERVICE_UUID "a1b2c3d0-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_MODE "a1b2c3d1-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_EXPRESSION "a1b2c3d2-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_BRIGHTNESS "a1b2c3d3-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_TZ_OFFSET "a1b2c3d4-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_GEO "a1b2c3d5-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_WIFI_SSID "a1b2c3d6-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_WIFI_PASS "a1b2c3d7-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_STATUS "a1b2c3d8-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_TEMP_UNIT "a1b2c3d9-e5f6-4a70-8c0d-00805f9b34fb"
#define BLE_CHAR_CHAT "a1b2c3da-e5f6-4a70-8c0d-00805f9b34fb"

#define CHAT_BUBBLE_MAX 80
#define CHAT_BUBBLE_MS 20000
// Face frames leave this many top pixels alone while a bubble is up
#define CHAT_BUBBLE_RESERVE_Y 84
