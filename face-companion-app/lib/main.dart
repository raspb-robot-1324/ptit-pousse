import 'package:flutter/material.dart';

import 'ble/face_ble.dart';
import 'screens/scan_screen.dart';
import 'theme.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(FaceCompanionApp(ble: FaceBleController()));
}

class FaceCompanionApp extends StatelessWidget {
  const FaceCompanionApp({super.key, required this.ble});

  final FaceBleController ble;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FaceDisplay',
      debugShowCheckedModeBanner: false,
      theme: FaceTheme.dark(),
      home: ScanScreen(ble: ble),
    );
  }
}
