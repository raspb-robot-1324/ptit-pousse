// BLE protocol shared with FaceDisplay firmware (see esp32 config.h)

class FaceBleIds {
  static const deviceName = 'FaceDisplay';

  static const service = 'a1b2c3d0-e5f6-4a70-8c0d-00805f9b34fb';
  static const mode = 'a1b2c3d1-e5f6-4a70-8c0d-00805f9b34fb';
  static const expression = 'a1b2c3d2-e5f6-4a70-8c0d-00805f9b34fb';
  static const brightness = 'a1b2c3d3-e5f6-4a70-8c0d-00805f9b34fb';
  static const tzOffset = 'a1b2c3d4-e5f6-4a70-8c0d-00805f9b34fb';
  static const geo = 'a1b2c3d5-e5f6-4a70-8c0d-00805f9b34fb';
  static const wifiSsid = 'a1b2c3d6-e5f6-4a70-8c0d-00805f9b34fb';
  static const wifiPass = 'a1b2c3d7-e5f6-4a70-8c0d-00805f9b34fb';
  static const status = 'a1b2c3d8-e5f6-4a70-8c0d-00805f9b34fb';
  static const tempUnit = 'a1b2c3d9-e5f6-4a70-8c0d-00805f9b34fb';
  static const chat = 'a1b2c3da-e5f6-4a70-8c0d-00805f9b34fb';
}

enum DisplayMode {
  face(0, 'Face'),
  clock(1, 'Clock'),
  weather(2, 'Weather'),
  facePeek(3, 'Face + time'),
  weatherClock(4, 'Weather + clock');

  const DisplayMode(this.value, this.label);
  final int value;
  final String label;

  static DisplayMode fromValue(int v) =>
      DisplayMode.values.firstWhere((e) => e.value == v, orElse: () => face);
}

enum FaceExpression {
  idle(0, 'Idle'),
  blink(1, 'Blink'),
  happy(2, 'Happy'),
  sleepy(3, 'Sleepy'),
  talk(4, 'Talk'),
  surprised(5, 'Surprised'),
  refill(6, 'Needs refill');

  const FaceExpression(this.value, this.label);
  final int value;
  final String label;

  static FaceExpression fromValue(int v) => FaceExpression.values
      .firstWhere((e) => e.value == v, orElse: () => idle);
}
