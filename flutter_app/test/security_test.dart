import 'package:flutter_test/flutter_test.dart';
import 'package:altraware_app/altraware_api.dart';

void main() {
  test('media inventory respects read-only placements and defaults old entries to editable', () {
    final readOnly = SiteMediaItem.fromJson({'id': 'favicon', 'editable': false});
    final normal = SiteMediaItem.fromJson({'id': 'project-faida-pos'});
    expect(readOnly.editable, isFalse);
    expect(normal.editable, isTrue);
  });

  test('production API origin is fixed and secure', () {
    final uri = Uri.parse(AltrawareApi.baseUrl);
    expect(uri.scheme, 'https');
    expect(uri.host, 'altra.tanzaniareach.com');
  });
}
