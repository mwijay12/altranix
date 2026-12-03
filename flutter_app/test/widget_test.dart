import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:altraware_app/main.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('opens services and explains pricing', (tester) async {
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    expect(find.text('Built around\nreal life.'), findsOneWidget);
    await tester.tap(find.text('Services').last);
    await tester.pumpAndSettle();
    expect(find.text('The right tool for your work.'), findsOneWidget);
    expect(find.text('From TSh 350,000'), findsOneWidget);
  });

  testWidgets('brief requires an idea before opening WhatsApp', (tester) async {
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('Contact').last);
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Prepare WhatsApp message'));
    await tester.tap(find.text('Prepare WhatsApp message'));
    await tester.pump();
    expect(find.text('Please add a short description of your project.'), findsOneWidget);
    expect(find.byType(TextField), findsNWidgets(2));
  });
}
