import 'package:flutter/material.dart';

import '../ble/face_ble.dart';
import '../ble/protocol.dart';
import '../theme.dart';

class StatusScreen extends StatelessWidget {
  const StatusScreen({super.key, required this.ble});

  final FaceBleController ble;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: ble,
      builder: (context, _) {
        final s = ble.status;
        return Scaffold(
          appBar: AppBar(title: const Text('Status')),
          body: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              _row('BLE', ble.isConnected ? 'Connected' : 'Disconnected'),
              _row('Mode', DisplayMode.fromValue(s.mode).label),
              _row('Expression', FaceExpression.fromValue(s.expr).label),
              _row('Brightness', '${s.bright}'),
              _row('Wi-Fi', s.wifi ? 'Connected' : 'Down'),
              _row('IP', s.ip.isEmpty ? '—' : s.ip),
              _row('RSSI', s.wifi ? '${s.rssi} dBm' : '—'),
              _row('Time sync', s.timeSynced ? 'Yes' : 'No'),
              _row(
                'Weather',
                s.weatherAgeSec < 0
                    ? 'None yet'
                    : '${s.tempC.toStringAsFixed(1)}°C · code ${s.weatherCode} · ${s.weatherAgeSec}s ago',
              ),
              const SizedBox(height: 20),
              Text(
                'Status updates over BLE notify every few seconds when connected.',
                style: TextStyle(color: FaceTheme.muted, height: 1.4),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _row(String k, String v) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: FaceTheme.panel,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(
            child: Text(k, style: const TextStyle(color: FaceTheme.muted)),
          ),
          Flexible(
            child: Text(
              v,
              textAlign: TextAlign.end,
              style: const TextStyle(
                color: FaceTheme.mint,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
