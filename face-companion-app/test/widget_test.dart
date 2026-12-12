import 'package:face_companion_app/ble/face_ble.dart';
import 'package:face_companion_app/main.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('App boots to scan screen', (tester) async {
    await tester.pumpWidget(FaceCompanionApp(ble: FaceBleController()));
    expect(find.textContaining('FaceDisplay'), findsWidgets);
  });
}
