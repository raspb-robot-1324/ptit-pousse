import 'package:flutter/material.dart';

import '../ble/face_ble.dart';
import '../ble/protocol.dart';
import '../theme.dart';
import 'chat_screen.dart';
import 'setup_screen.dart';
import 'status_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key, required this.ble});

  final FaceBleController ble;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: ble,
      builder: (context, _) {
        final mode = DisplayMode.fromValue(ble.status.mode);
        return Scaffold(
          appBar: AppBar(
            title: const Text('FaceDisplay'),
            actions: [
              IconButton(
                tooltip: 'Talk to pot',
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => ChatScreen(ble: ble),
                    ),
                  );
                },
                icon: const Icon(Icons.chat_bubble_outline),
              ),
              IconButton(
                tooltip: 'Setup',
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => SetupScreen(ble: ble),
                    ),
                  );
                },
                icon: const Icon(Icons.settings_outlined),
              ),
              IconButton(
                tooltip: 'Status',
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => StatusScreen(ble: ble),
                    ),
                  );
                },
                icon: const Icon(Icons.info_outline),
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
            children: [
              _connectionBanner(context),
              const SizedBox(height: 16),
              Material(
                color: FaceTheme.panel,
                borderRadius: BorderRadius.circular(14),
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => ChatScreen(ble: ble),
                      ),
                    );
                  },
                  child: const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                    child: Row(
                      children: [
                        Icon(Icons.chat_bubble_outline, color: FaceTheme.mint),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'Talk to P\'tit Pousse',
                            style: TextStyle(
                              color: FaceTheme.mint,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        Icon(Icons.chevron_right, color: FaceTheme.muted),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 20),
              Text('Mode', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: DisplayMode.values.map((m) {
                  final selected = mode == m;
                  return ChoiceChip(
                    label: Text(m.label),
                    selected: selected,
                    selectedColor: FaceTheme.mint,
                    labelStyle: TextStyle(
                      color: selected ? FaceTheme.bg : FaceTheme.mint,
                      fontWeight: FontWeight.w600,
                    ),
                    backgroundColor: FaceTheme.panel,
                    onSelected: (_) => ble.setMode(m),
                  );
                }).toList(),
              ),
              const SizedBox(height: 28),
              Text('Expression',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 10),
              GridView.count(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisCount: 2,
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                childAspectRatio: 1.6,
                children: FaceExpression.values.map((e) {
                  final selected =
                      FaceExpression.fromValue(ble.status.expr) == e;
                  return Material(
                    color: selected ? FaceTheme.mint : FaceTheme.panel,
                    borderRadius: BorderRadius.circular(16),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: () => ble.setExpression(e),
                      child: Center(
                        child: Text(
                          e.label,
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: selected ? FaceTheme.bg : FaceTheme.mint,
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 28),
              Text(
                'Brightness  ${ble.status.bright}',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              Slider(
                value: ble.status.bright.toDouble().clamp(0, 100),
                min: 0,
                max: 100,
                divisions: 20,
                label: '${ble.status.bright}',
                onChanged: (_) {},
                onChangeEnd: (v) => ble.setBrightness(v.round()),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _connectionBanner(BuildContext context) {
    final ok = ble.isConnected;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: FaceTheme.panel,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: ok ? FaceTheme.mint.withOpacity(0.4) : FaceTheme.muted,
        ),
      ),
      child: Row(
        children: [
          Icon(
            ok ? Icons.bluetooth_connected : Icons.bluetooth_disabled,
            color: ok ? FaceTheme.mint : FaceTheme.muted,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              ok
                  ? 'Connected · ${ble.device?.platformName ?? FaceBleIds.deviceName}'
                  : 'Not connected',
              style: TextStyle(
                color: ok ? FaceTheme.mint : FaceTheme.muted,
              ),
            ),
          ),
          if (ok)
            TextButton(
              onPressed: ble.disconnect,
              child: const Text('Disconnect'),
            ),
        ],
      ),
    );
  }
}
