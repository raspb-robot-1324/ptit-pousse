import 'package:flutter/material.dart';

/// Mint-on-black — matches the round LCD face genre
class FaceTheme {
  static const mint = Color(0xFF99D98C);
  static const mintDim = Color(0xFF5A9A52);
  static const bg = Color(0xFF0A0C0A);
  static const panel = Color(0xFF141814);
  static const muted = Color(0xFF7A9A74);

  static ThemeData dark() {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: bg,
      colorScheme: const ColorScheme.dark(
        primary: mint,
        secondary: mintDim,
        surface: panel,
        onPrimary: bg,
        onSurface: mint,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: bg,
        foregroundColor: mint,
        elevation: 0,
      ),
    );
  }
}
