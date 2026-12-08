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
  testWidgets('AI assistant is visible and clearly explains privacy', (tester) async {
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('AI chat'));
    await tester.pumpAndSettle();
    expect(find.text('Altraware AI'), findsOneWidget);
    expect(find.textContaining('Messages are sent to an AI provider'), findsOneWidget);
    expect(find.byTooltip('Send question'), findsOneWidget);
    await tester.tap(find.byTooltip('Close assistant'));
    await tester.pumpAndSettle();
  });

  testWidgets('compact phone keeps bottom navigation and AI accessible', (tester) async {
    final oldHandler = FlutterError.onError;
    FlutterError.onError = (details) { debugPrint(details.toString()); oldHandler?.call(details); };
    addTearDown(() => FlutterError.onError = oldHandler);
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(const AltrawareApp());
    await tester.pumpAndSettle();
    final homeError = tester.takeException();
    if (homeError is FlutterError) debugPrint(homeError.toStringDeep());
    expect(homeError, isNull, reason: 'compact home layout');
    expect(find.text('AI chat'), findsOneWidget);
    await tester.tap(find.text('AI chat'));
    await tester.pumpAndSettle();
    expect(find.text('Altraware AI'), findsOneWidget);
    final chatError = tester.takeException();
    if (chatError is FlutterError) debugPrint(chatError.toStringDeep());
    expect(chatError, isNull, reason: 'compact chat layout');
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
