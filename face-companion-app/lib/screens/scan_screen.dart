import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';

import '../ble/face_ble.dart';
import '../theme.dart';
import 'home_screen.dart';

class ScanScreen extends StatefulWidget {
  const ScanScreen({super.key, required this.ble});

  final FaceBleController ble;

  @override
  State<ScanScreen> createState() => _ScanScreenState();
}

class _ScanScreenState extends State<ScanScreen> {
  Future<void> _ensurePermissions() async {
    await [
      Permission.bluetoothScan,
      Permission.bluetoothConnect,
      Permission.locationWhenInUse,
    ].request();
  }

  Future<void> _scan() async {
    await _ensurePermissions();
    await widget.ble.startScan();
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _scan());
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: widget.ble,
      builder: (context, _) {
        final ble = widget.ble;
        return Scaffold(
          appBar: AppBar(title: const Text('Find FaceDisplay')),
          body: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Power the ESP32 and keep it nearby. Looking for BLE name FaceDisplay.',
                  style: TextStyle(color: FaceTheme.muted, height: 1.4),
                ),
                const SizedBox(height: 16),
                if (ble.error != null)
                  Text(ble.error!, style: const TextStyle(color: Colors.redAccent)),
                const SizedBox(height: 8),
                FilledButton.icon(
                  onPressed: ble.scanning ? null : _scan,
                  icon: ble.scanning
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.radar),
                  label: Text(ble.scanning ? 'Scanning…' : 'Scan again'),
                ),
                const SizedBox(height: 20),
                Expanded(
                  child: ble.results.isEmpty
                      ? Center(
                          child: Text(
                            ble.scanning
                                ? 'Searching…'
                                : 'No devices yet',
                            style: const TextStyle(color: FaceTheme.muted),
                          ),
                        )
                      : ListView.separated(
                          itemCount: ble.results.length,
                          separatorBuilder: (_, __) => const SizedBox(height: 8),
                          itemBuilder: (context, i) {
                            final r = ble.results[i];
                            final name = r.advertisementData.advName.isNotEmpty
                                ? r.advertisementData.advName
                                : r.device.platformName;
                            return ListTile(
                              tileColor: FaceTheme.panel,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                              title: Text(
                                name.isEmpty ? 'FaceDisplay' : name,
                                style: const TextStyle(color: FaceTheme.mint),
                              ),
                              subtitle: Text(
                                '${r.device.remoteId} · RSSI ${r.rssi}',
                                style: const TextStyle(color: FaceTheme.muted),
                              ),
                              trailing: ble.connecting
                                  ? const SizedBox(
                                      width: 22,
                                      height: 22,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                      ),
                                    )
                                  : const Icon(Icons.chevron_right,
                                      color: FaceTheme.mint),
                              onTap: ble.connecting
                                  ? null
                                  : () async {
                                      await ble.connect(r.device);
                                      if (!context.mounted) return;
                                      if (ble.isConnected) {
                                        Navigator.of(context).pushReplacement(
                                          MaterialPageRoute(
                                            builder: (_) =>
                                                HomeScreen(ble: ble),
                                          ),
                                        );
                                      }
                                    },
                            );
                          },
                        ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
