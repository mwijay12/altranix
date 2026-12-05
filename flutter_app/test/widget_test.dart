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
    await tester.pumpAndSettle();
    await tester.tap(find.text('Prepare WhatsApp message'));
    await tester.pump();
    expect(find.text('Please add a short description of your project.'), findsOneWidget);
    expect(find.byType(TextField), findsNWidgets(2));
  });
  testWidgets('demo assistant can guide visitors to services', (tester) async {
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Open demo assistant'));
    await tester.pumpAndSettle();
    expect(find.text('DEMO · PREPARED ANSWERS'), findsOneWidget);
    await tester.enterText(find.byType(TextField), 'bei');
    await tester.tap(find.byTooltip('Send question'));
    await tester.pumpAndSettle();
    expect(find.textContaining('TSh 350,000'), findsOneWidget);
    await tester.ensureVisible(find.text('Open Services →'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Open Services →'));
    await tester.pumpAndSettle();
    expect(find.text('The right tool for your work.'), findsOneWidget);
  });

  testWidgets('saved projects filter is usable when empty', (tester) async {
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('Our work').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Saved (0)'));
    await tester.pumpAndSettle();
    expect(find.textContaining('No saved projects yet'), findsOneWidget);
  });
}
