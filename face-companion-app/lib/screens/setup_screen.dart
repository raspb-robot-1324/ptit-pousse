import 'package:flutter/material.dart';

import '../ble/face_ble.dart';
import '../theme.dart';

class SetupScreen extends StatefulWidget {
  const SetupScreen({super.key, required this.ble});

  final FaceBleController ble;

  @override
  State<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends State<SetupScreen> {
  final _ssid = TextEditingController();
  final _pass = TextEditingController();
  final _lat = TextEditingController(text: '48.8566');
  final _lon = TextEditingController(text: '2.3522');
  int _tzMinutes = DateTime.now().timeZoneOffset.inMinutes;
  bool _celsius = true;
  String? _msg;

  @override
  void dispose() {
    _ssid.dispose();
    _pass.dispose();
    _lat.dispose();
    _lon.dispose();
    super.dispose();
  }

  Future<void> _sendWifi() async {
    setState(() => _msg = 'Sending Wi-Fi…');
    await widget.ble.setWifi(_ssid.text.trim(), _pass.text);
    setState(() => _msg = 'Wi-Fi credentials sent. Device will connect.');
  }

  Future<void> _sendGeoTz() async {
    final lat = double.tryParse(_lat.text.trim());
    final lon = double.tryParse(_lon.text.trim());
    if (lat == null || lon == null) {
      setState(() => _msg = 'Invalid lat/lon');
      return;
    }
    await widget.ble.setGeo(lat, lon);
    await widget.ble.setTzOffsetMinutes(_tzMinutes);
    await widget.ble.setUseCelsius(_celsius);
    setState(() => _msg = 'Location, timezone & units saved.');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Setup')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text('Wi-Fi', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          TextField(
            controller: _ssid,
            decoration: const InputDecoration(
              labelText: 'SSID',
              filled: true,
            ),
          ),
          const SizedBox(height: 8),
          TextField(
            controller: _pass,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'Password',
              filled: true,
            ),
          ),
          const SizedBox(height: 12),
          FilledButton(onPressed: _sendWifi, child: const Text('Send to device')),
          const SizedBox(height: 28),
          Text('Location & time',
              style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _lat,
                  keyboardType:
                      const TextInputType.numberWithOptions(decimal: true, signed: true),
                  decoration: const InputDecoration(
                    labelText: 'Latitude',
                    filled: true,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _lon,
                  keyboardType:
                      const TextInputType.numberWithOptions(decimal: true, signed: true),
                  decoration: const InputDecoration(
                    labelText: 'Longitude',
                    filled: true,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Timezone offset (minutes from UTC)'),
            subtitle: Text('$_tzMinutes  (phone: ${DateTime.now().timeZoneOffset.inMinutes})',
                style: const TextStyle(color: FaceTheme.muted)),
          ),
          Slider(
            value: _tzMinutes.toDouble().clamp(-720, 840),
            min: -720,
            max: 840,
            divisions: 104,
            label: '$_tzMinutes',
            onChanged: (v) => setState(() => _tzMinutes = v.round()),
          ),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Use Celsius'),
            value: _celsius,
            activeColor: FaceTheme.mint,
            onChanged: (v) => setState(() => _celsius = v),
          ),
          FilledButton(
            onPressed: _sendGeoTz,
            child: const Text('Save location / TZ / units'),
          ),
          if (_msg != null) ...[
            const SizedBox(height: 16),
            Text(_msg!, style: const TextStyle(color: FaceTheme.mint)),
          ],
        ],
      ),
    );
  }
}
