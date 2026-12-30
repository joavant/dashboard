import 'package:flutter_test/flutter_test.dart';
import 'package:dashboard/main.dart';

void main() {
  testWidgets('Dashboard app builds', (WidgetTester tester) async {
    await tester.pumpWidget(const DashboardApp());
    expect(find.text('Dashboard personnel'), findsOneWidget);
  });
}
