import 'package:flutter/material.dart';

/// A navigable design preview only; no sign-in, Firestore or client data is connected.
class AdminPreview extends StatelessWidget {
  const AdminPreview({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfff6f2ec),
    appBar: AppBar(title: const Text('Studio workspace'), backgroundColor: const Color(0xfff6f2ec)),
    body: ListView(padding: const EdgeInsets.all(20), children: [
      const Text('ADMIN · DESIGN PREVIEW', style: TextStyle(fontSize: 11, color: Color(0xffad3d20), letterSpacing: 1, fontWeight: FontWeight.w700)),
      const SizedBox(height: 14),
      const Text('Your studio,\nin one place.', style: TextStyle(fontSize: 34, height: 1.08, letterSpacing: -1.4, fontWeight: FontWeight.w700)),
      const SizedBox(height: 16),
      Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: const Color(0xffffe6d7), borderRadius: BorderRadius.circular(14)), child: const Text('Preview only. This screen is not protected, does not sign in and is not connected to Firebase. Do not enter client data.', style: TextStyle(color: Color(0xff64361f), height: 1.5))),
      const SizedBox(height: 28),
      const Text('What will connect later', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
      const SizedBox(height: 12),
      ...const [
        (Icons.inbox_outlined, 'Project briefs', 'Review enquiries received from the website.'),
        (Icons.work_outline, 'Projects & clients', 'Follow the work and the people behind it.'),
        (Icons.task_alt_outlined, 'Tasks & documents', 'Track delivery and manage studio paperwork.'),
      ].map((entry) => Container(margin: const EdgeInsets.only(bottom: 10), padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xffe5ded7))), child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(entry.$1, color: const Color(0xffd94322)), const SizedBox(width: 14), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(entry.$2, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)), const SizedBox(height: 5), Text(entry.$3, style: const TextStyle(color: Color(0xff5d5b58), height: 1.5))]))
      ]))),
      const SizedBox(height: 12),
      const Text('Firebase Authentication and secure access will be configured before real workspace data is used.', style: TextStyle(color: Color(0xff5d5b58), height: 1.5)),
    ]),
  );
}
