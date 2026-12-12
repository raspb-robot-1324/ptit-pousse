import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'protocol.dart';

class DeviceStatus {
  final int mode;
  final int expr;
  final int bright;
  final bool wifi;
  final String ip;
  final int rssi;
  final bool timeSynced;
  final int weatherAgeSec;
  final double tempC;
  final int weatherCode;

  const DeviceStatus({
    this.mode = 0,
    this.expr = 0,
    this.bright = 80,
    this.wifi = false,
    this.ip = '',
    this.rssi = 0,
    this.timeSynced = false,
    this.weatherAgeSec = -1,
    this.tempC = 0,
    this.weatherCode = -1,
  });

  factory DeviceStatus.fromJson(Map<String, dynamic> j) {
    return DeviceStatus(
      mode: (j['mode'] as num?)?.toInt() ?? 0,
      expr: (j['expr'] as num?)?.toInt() ?? 0,
      bright: (j['bright'] as num?)?.toInt() ?? 80,
      wifi: j['wifi'] == true,
      ip: '${j['ip'] ?? ''}',
      rssi: (j['rssi'] as num?)?.toInt() ?? 0,
      timeSynced: j['time'] == true,
      weatherAgeSec: (j['wAge'] as num?)?.toInt() ?? -1,
      tempC: (j['temp'] as num?)?.toDouble() ?? 0,
      weatherCode: (j['wCode'] as num?)?.toInt() ?? -1,
    );
  }
}

class FaceBleController extends ChangeNotifier {
  BluetoothDevice? device;
  bool scanning = false;
  bool connecting = false;
  String? error;
  DeviceStatus status = const DeviceStatus();
  final List<ScanResult> results = [];

  final Map<String, BluetoothCharacteristic> _chars = {};
  StreamSubscription<List<ScanResult>>? _scanSub;
  StreamSubscription<List<int>>? _statusSub;

  bool get isConnected => device != null && device!.isConnected;

  Future<void> startScan() async {
    error = null;
    results.clear();
    scanning = true;
    notifyListeners();

    try {
      if (await FlutterBluePlus.isSupported == false) {
        error = 'Bluetooth not supported';
        scanning = false;
        notifyListeners();
        return;
      }
      await FlutterBluePlus.adapterState
          .where((s) => s == BluetoothAdapterState.on)
          .first
          .timeout(const Duration(seconds: 8));

      await FlutterBluePlus.startScan(
        timeout: const Duration(seconds: 8),
        androidUsesFineLocation: true,
      );
      _scanSub?.cancel();
      _scanSub = FlutterBluePlus.scanResults.listen((list) {
        results
          ..clear()
          ..addAll(list.where((r) {
            final n = r.advertisementData.advName;
            return n.contains(FaceBleIds.deviceName) ||
                r.device.platformName.contains(FaceBleIds.deviceName);
          }));
        // Also keep unnamed matches if service UUID advertised
        for (final r in list) {
          if (r.advertisementData.serviceUuids
              .any((u) => u.str.toLowerCase() == FaceBleIds.service)) {
            if (!results.any((e) => e.device.remoteId == r.device.remoteId)) {
              results.add(r);
            }
          }
        }
        notifyListeners();
      });
      await Future<void>.delayed(const Duration(seconds: 8));
      await FlutterBluePlus.stopScan();
    } catch (e) {
      error = '$e';
    } finally {
      scanning = false;
      notifyListeners();
    }
  }

  Future<void> connect(BluetoothDevice d) async {
    connecting = true;
    error = null;
    notifyListeners();
    try {
      await FlutterBluePlus.stopScan();
      await d.connect(timeout: const Duration(seconds: 12));
      device = d;
      await d.discoverServices();
      _chars.clear();
      for (final s in d.servicesList) {
        if (s.uuid.str.toLowerCase() != FaceBleIds.service) continue;
        for (final c in s.characteristics) {
          _chars[c.uuid.str.toLowerCase()] = c;
        }
      }
      final st = _chars[FaceBleIds.status];
      if (st != null) {
        await st.setNotifyValue(true);
        _statusSub?.cancel();
        _statusSub = st.onValueReceived.listen((data) {
          try {
            final text = utf8.decode(data);
            status = DeviceStatus.fromJson(
              jsonDecode(text) as Map<String, dynamic>,
            );
            notifyListeners();
          } catch (_) {}
        });
        await st.read();
      }
    } catch (e) {
      error = '$e';
      device = null;
    } finally {
      connecting = false;
      notifyListeners();
    }
  }

  Future<void> disconnect() async {
    _statusSub?.cancel();
    await device?.disconnect();
    device = null;
    _chars.clear();
    notifyListeners();
  }

  BluetoothCharacteristic? _c(String uuid) => _chars[uuid.toLowerCase()];

  Future<void> writeU8(String uuid, int value) async {
    final c = _c(uuid);
    if (c == null) return;
    await c.write([value & 0xff], withoutResponse: false);
  }

  Future<void> setMode(DisplayMode m) => writeU8(FaceBleIds.mode, m.value);
  Future<void> setExpression(FaceExpression e) =>
      writeU8(FaceBleIds.expression, e.value);
  Future<void> setBrightness(int b) =>
      writeU8(FaceBleIds.brightness, b.clamp(0, 100));

  Future<void> setTzOffsetMinutes(int minutes) async {
    final c = _c(FaceBleIds.tzOffset);
    if (c == null) return;
    final b = ByteData(2)..setInt16(0, minutes, Endian.little);
    await c.write(b.buffer.asUint8List(), withoutResponse: false);
  }

  Future<void> setGeo(double lat, double lon) async {
    final c = _c(FaceBleIds.geo);
    if (c == null) return;
    final b = ByteData(8)
      ..setFloat32(0, lat, Endian.little)
      ..setFloat32(4, lon, Endian.little);
    await c.write(b.buffer.asUint8List(), withoutResponse: false);
  }

  Future<void> setWifi(String ssid, String pass) async {
    final s = _c(FaceBleIds.wifiSsid);
    final p = _c(FaceBleIds.wifiPass);
    if (s == null || p == null) return;
    await s.write(utf8.encode(ssid), withoutResponse: false);
    await p.write(utf8.encode(pass), withoutResponse: false);
  }

  Future<void> setUseCelsius(bool celsius) =>
      writeU8(FaceBleIds.tempUnit, celsius ? 1 : 0);

  /// Show [text] as a speech bubble on the pot LCD (UTF-8, ≤80 chars).
  Future<void> sendChatBubble(String text) async {
    final c = _c(FaceBleIds.chat);
    if (c == null) return;
    var t = text.trim();
    if (t.isEmpty) return;
    if (t.length > 80) t = '${t.substring(0, 79)}…';
    await c.write(utf8.encode(t), withoutResponse: false);
  }

  /// Stable id for daily chat quota — prefers the connected pot's BLE id.
  String get deviceId {
    final id = device?.remoteId.str;
    if (id != null && id.isNotEmpty) {
      return id.replaceAll(RegExp(r'[^a-zA-Z0-9_-]'), '_');
    }
    return 'phone';
  }

  @override
  void dispose() {
    _scanSub?.cancel();
    _statusSub?.cancel();
    super.dispose();
  }
}
