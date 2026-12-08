import 'dart:async';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

import 'firebase_options.dart';
import 'studio_data.dart';
import 'admin_preview.dart';
import 'admin_session_guard.dart';
import 'assistant_demo.dart';

const ink = Color(0xff141719);
const orange = Color(0xffc93a18);
const paper = Color(0xfff6f2ec);
const muted = Color(0xff5d5b58);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  } catch (_) {
    // Allow running in headless widget tests where platform channels are absent.
  }
  runApp(const AdminSessionGuard(child: AltrawareApp()));
}

class AltrawareApp extends StatelessWidget {
  const AltrawareApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Altraware Technology',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(seedColor: orange, surface: paper),
          scaffoldBackgroundColor: paper,
          appBarTheme: const AppBarTheme(backgroundColor: paper, foregroundColor: ink, elevation: 0),
          textTheme: ThemeData.light().textTheme.apply(bodyColor: ink, displayColor: ink),
          navigationBarTheme: NavigationBarThemeData(
            backgroundColor: const Color(0xfffffcf8),
            indicatorColor: const Color(0xffffddd0),
            labelTextStyle: WidgetStateProperty.all(const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
          ),
          filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(
            backgroundColor: orange, foregroundColor: Colors.white, minimumSize: const Size(48, 48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          )),
        ),
        home: const StudioShell(),
      );
}

class StudioShell extends StatefulWidget {
  const StudioShell({super.key});
  @override
  State<StudioShell> createState() => _StudioShellState();
}

class _StudioShellState extends State<StudioShell> {
  int selected = 0;
  Map<String, String> media = {};
  StreamSubscription<QuerySnapshot<Map<String, dynamic>>>? mediaSubscription;
  StreamSubscription<RemoteMessage>? messageSubscription;
  final saved = <String>{};
  bool savedLoaded = false;
  bool savedAvailable = true;
  bool saving = false;
  bool showSaved = false;
  final name = TextEditingController();
  final brief = TextEditingController();
  String projectType = services.first.title;

  @override
  void initState() {
    super.initState();
    _loadSaved();
    if (Firebase.apps.isNotEmpty) {
      mediaSubscription = FirebaseFirestore.instance.collection('site_media').snapshots().listen((snapshot) {
        final images = <String, String>{};
        for (final doc in snapshot.docs) {
          final value = doc.data()['url'];
          if (value is String && Uri.tryParse(value)?.scheme == 'https') images[doc.id] = value;
        }
        if (mounted) setState(() => media = images);
      }, onError: (_) { /* Keep bundled defaults when offline or access is denied. */ });
      messageSubscription = FirebaseMessaging.onMessage.listen((message) {
        if (!mounted) return;
        final title = message.notification?.title ?? 'Altraware Update';
        final body = message.notification?.body ?? '';
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(body.isEmpty ? title : '$title — $body')),
        );
      });
    }
  }

  Future<void> _loadSaved() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      if (mounted) setState(() { saved.addAll(prefs.getStringList('saved_projects') ?? []); savedLoaded = true; });
    } catch (_) {
      if (mounted) setState(() { savedAvailable = false; savedLoaded = true; });
    }
  }

  Future<void> _toggleSaved(String id) async {
    if (!savedLoaded || !savedAvailable || saving) return;
    final previous = Set<String>.of(saved);
    setState(() { saving = true; saved.contains(id) ? saved.remove(id) : saved.add(id); });
    try {
      final prefs = await SharedPreferences.getInstance();
      if (!await prefs.setStringList('saved_projects', saved.toList())) throw StateError('Save failed');
    } catch (_) {
      if (!mounted) return;
      setState(() { saved..clear()..addAll(previous); });
      _message('Could not save on this device. Please try again.');
    } finally {
      if (mounted) setState(() => saving = false);
    }
  }

  void _message(String message) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));

  Future<void> _open(Uri uri) async {
    try {
      if (!await launchUrl(uri, mode: LaunchMode.externalApplication)) throw StateError('Cannot open link');
    } catch (_) {
      if (mounted) _message('Could not open the link. Please try again or email altrawaretechnology@gmail.com.');
    }
  }

  void _openBrief() {
    if (brief.text.trim().isEmpty) { _message('Please add a short description of your project.'); return; }
    final text = 'Habari Altraware!${name.text.trim().isEmpty ? '' : ' My name is ${name.text.trim()}.'}\nProject: $projectType\nBrief: ${brief.text.trim()}';
    _open(Uri.https('wa.me', '/255792867427', {'text': text}));
  }

  @override
  void dispose() { mediaSubscription?.cancel(); messageSubscription?.cancel(); name.dispose(); brief.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    final screens = <Widget>[
      HomeScreen(onExplore: () => setState(() => selected = 1), onContact: () => setState(() => selected = 3), onWork: () => setState(() => selected = 2)),
      ServicesScreen(onContact: () => setState(() => selected = 3)),
      WorkScreen(media: media, saved: saved, savedLoaded: savedLoaded && !saving, savedAvailable: savedAvailable, showSaved: showSaved, onFilter: (value) => setState(() => showSaved = value), onSave: _toggleSaved, onOpen: (url) => _open(Uri.parse(url))),
      ContactScreen(name: name, brief: brief, projectType: projectType, onType: (value) => setState(() => projectType = value), onSend: _openBrief, onEmail: () => _open(Uri(scheme: 'mailto', path: 'altrawaretechnology@gmail.com'))),
    ];
    return Scaffold(
      appBar: AppBar(titleSpacing: 20, title: const Brand(), actions: [IconButton(tooltip: 'Open demo assistant', onPressed: () => showModalBottomSheet<void>(context: context, isScrollControlled: true, builder: (_) => AssistantDemo(onNavigate: (index) => setState(() => selected = index))), icon: const Icon(Icons.auto_awesome_outlined)), IconButton(tooltip: 'Open admin preview', onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const AdminPreview())), icon: const Icon(Icons.dashboard_outlined)), const SizedBox(width: 8)]),
      body: SafeArea(child: AnimatedSwitcher(
        duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 180),
        child: KeyedSubtree(key: ValueKey(selected), child: screens[selected]),
      )),
      bottomNavigationBar: NavigationBar(selectedIndex: selected, onDestinationSelected: (index) => setState(() => selected = index), destinations: const [
        NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
        NavigationDestination(icon: Icon(Icons.grid_view_outlined), selectedIcon: Icon(Icons.grid_view), label: 'Services'),
        NavigationDestination(icon: Icon(Icons.work_outline), selectedIcon: Icon(Icons.work), label: 'Our work'),
        NavigationDestination(icon: Icon(Icons.chat_bubble_outline), selectedIcon: Icon(Icons.chat_bubble), label: 'Contact'),
      ]),
    );
  }
}

class Brand extends StatelessWidget {
  const Brand({super.key});
  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [
    Container(width: 42, height: 38, padding: const EdgeInsets.all(4), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10)), child: Image.asset('assets/altraware-logo.png', excludeFromSemantics: true)),
    const SizedBox(width: 9),
    const Text('altraware', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, letterSpacing: -.8)),
    const Text('.', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: orange)),
  ]);
}

class PageFrame extends StatelessWidget {
  const PageFrame({super.key, required this.children});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.fromLTRB(20, 12, 20, 40),
    children: [Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 760), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children)))],
  );
}

class SectionHeading extends StatelessWidget {
  const SectionHeading(this.kicker, this.title, {super.key, this.description});
  final String kicker, title;
  final String? description;
  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
    Text(kicker.toUpperCase(), style: const TextStyle(color: orange, fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 1)),
    const SizedBox(height: 12),
    Text(title, style: const TextStyle(fontSize: 34, height: 1.08, fontWeight: FontWeight.w700, letterSpacing: -1.5)),
    if (description != null) ...[const SizedBox(height: 12), Text(description!, style: const TextStyle(color: muted, fontSize: 15, height: 1.6))],
  ]);
}

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key, required this.onExplore, required this.onContact, required this.onWork});
  final VoidCallback onExplore, onContact, onWork;
  @override
  Widget build(BuildContext context) => PageFrame(children: [
    Container(padding: const EdgeInsets.all(26), decoration: BoxDecoration(gradient: const LinearGradient(begin: Alignment.topRight, end: Alignment.bottomLeft, colors: [Color(0xff572a20), ink, ink], stops: [0, .55, 1]), borderRadius: BorderRadius.circular(24)), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const Text('DESIGNED IN DAR ES SALAAM', style: TextStyle(color: Color(0xffffb096), fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.1)),
      const SizedBox(height: 30),
      const Text('Built around\nreal life.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 42, height: 1.05, letterSpacing: -2)),
      const SizedBox(height: 16),
      const Text('Websites, apps and business systems for the people who use them.', style: TextStyle(color: Color(0xffe2dcd6), fontSize: 16, height: 1.55)),
      const SizedBox(height: 26),
      FilledButton.icon(onPressed: onContact, icon: const Icon(Icons.arrow_outward, size: 18), label: const Text('Start a project')),
      const SizedBox(height: 24),
      const Divider(color: Color(0xff494745)),
      const Text('DAR ES SALAAM · TANZANIA', style: TextStyle(color: Color(0xffc9c3bd), fontSize: 10, letterSpacing: 1)),
    ])),
    const SizedBox(height: 38),
    const SectionHeading('What we do', 'Useful tools, thoughtfully made.', description: 'From the first conversation to handover, we make technology fit the work.'),
    const SizedBox(height: 12),
    ...services.map((s) => ListTile(contentPadding: EdgeInsets.zero, leading: Text(s.iconLabel, style: const TextStyle(color: orange, fontWeight: FontWeight.bold)), title: Text(s.title, style: const TextStyle(fontWeight: FontWeight.w700)), trailing: const Icon(Icons.arrow_forward, size: 19), onTap: onExplore)),
    const SizedBox(height: 28),
    OutlinedButton.icon(onPressed: onWork, icon: const Icon(Icons.arrow_outward, size: 18), label: const Text('Explore selected work'), style: OutlinedButton.styleFrom(minimumSize: const Size(48, 50), foregroundColor: ink)),
  ]);
}

class ServicesScreen extends StatelessWidget {
  const ServicesScreen({super.key, required this.onContact});
  final VoidCallback onContact;
  @override
  Widget build(BuildContext context) => PageFrame(children: [
    const SizedBox(height: 16),
    const SectionHeading('Services & starting prices', 'The right tool for your work.', description: 'Every project is different. Starting prices are indicative; scope and final pricing are agreed in writing.'),
    const SizedBox(height: 24),
    ...services.map((s) => Container(margin: const EdgeInsets.only(bottom: 12), padding: const EdgeInsets.all(20), decoration: BoxDecoration(color: Colors.white, border: Border.all(color: const Color(0xffe4ded6)), borderRadius: BorderRadius.circular(18)), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Row(children: [Text(s.iconLabel, style: const TextStyle(color: orange, fontWeight: FontWeight.w700)), const Spacer(), Flexible(child: Text(s.price, textAlign: TextAlign.right, style: const TextStyle(fontWeight: FontWeight.w700, fontFeatures: [FontFeature.tabularFigures()])))]),
      const SizedBox(height: 14), Text(s.title, style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, letterSpacing: -.6)), const SizedBox(height: 8), Text(s.description, style: const TextStyle(color: muted, fontSize: 14, height: 1.55)),
    ]))),
    const SizedBox(height: 30), const SectionHeading('Our process', 'A clear path, together.', description: 'Five phases, from your first conversation through launch and support.'), const SizedBox(height: 20),
    ...phases.indexed.map((entry) => Padding(padding: const EdgeInsets.only(bottom: 19), child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Container(width: 34, height: 34, alignment: Alignment.center, decoration: BoxDecoration(color: const Color(0xffffe2d6), borderRadius: BorderRadius.circular(11)), child: Text('${entry.$1 + 1}', style: const TextStyle(color: orange, fontWeight: FontWeight.w800))),
      const SizedBox(width: 14), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(entry.$2.title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)), const SizedBox(height: 4), Text(entry.$2.description, style: const TextStyle(color: muted, height: 1.5))])),
    ]))),
    const SizedBox(height: 12), FilledButton(onPressed: onContact, child: const Text('Discuss your project')),
  ]);
}

class WorkScreen extends StatelessWidget {
  const WorkScreen({super.key, required this.media, required this.saved, required this.savedLoaded, required this.savedAvailable, required this.showSaved, required this.onFilter, required this.onSave, required this.onOpen});
  final Map<String, String> media;
  final Set<String> saved;
  final bool savedLoaded, savedAvailable, showSaved;
  final ValueChanged<bool> onFilter;
  final ValueChanged<String> onSave, onOpen;
  @override
  Widget build(BuildContext context) => PageFrame(children: [
    const SizedBox(height: 16), const SectionHeading('Selected work', 'Made for real life.', description: 'Explore a selection of platforms and websites. Save a project on this device to find it again.'),
    if (savedLoaded && !savedAvailable) const Padding(padding: EdgeInsets.only(top: 12), child: Text('Saving is unavailable on this device.', style: TextStyle(color: muted))),
    const SizedBox(height: 18),
    Wrap(spacing: 8, children: [
      ChoiceChip(label: const Text('All projects'), selected: !showSaved, onSelected: (_) => onFilter(false)),
      ChoiceChip(label: Text('Saved (${saved.length})'), selected: showSaved, onSelected: savedAvailable ? (_) => onFilter(true) : null),
    ]),
    if (showSaved && saved.isEmpty) const Padding(padding: EdgeInsets.symmetric(vertical: 24), child: Text('No saved projects yet. Tap Save on a project to find it here.', style: TextStyle(color: muted, height: 1.5))),
    const SizedBox(height: 16),
    ...projects.where((p) => !showSaved || saved.contains(p.id)).map((p) => Container(margin: const EdgeInsets.only(bottom: 18), clipBehavior: Clip.antiAlias, decoration: BoxDecoration(color: Colors.white, border: Border.all(color: const Color(0xffe4ded6)), borderRadius: BorderRadius.circular(20)), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      AspectRatio(aspectRatio: 16 / 9, child: Image.network(media[{'faida': 'project-faida-pos', 'uaut': 'project-uaut-connect', 'aymi': 'project-aymi-africa', 'caretrack': 'project-caretrack-secondary'}[p.id]] ?? p.image, fit: BoxFit.cover, semanticLabel: '${p.title} project preview', loadingBuilder: (context, child, progress) => progress == null ? child : const ImagePlaceholder(label: 'Loading project image…'), errorBuilder: (context, error, stack) => const ImagePlaceholder(label: 'Project image unavailable offline'))),
      Padding(padding: const EdgeInsets.all(18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(p.type, style: const TextStyle(color: orange, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: .7)),
        const SizedBox(height: 9), Text(p.title, style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, letterSpacing: -.6)),
        const SizedBox(height: 7), Text(p.description, style: const TextStyle(color: muted, height: 1.55)),
        const SizedBox(height: 12), Wrap(spacing: 8, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
          TextButton.icon(onPressed: () => onOpen(p.url), icon: const Icon(Icons.open_in_new, size: 18), label: const Text('Visit site')),
          TextButton.icon(onPressed: savedLoaded && savedAvailable ? () => onSave(p.id) : null, icon: Icon(saved.contains(p.id) ? Icons.bookmark : Icons.bookmark_border, size: 20), label: Text(saved.contains(p.id) ? 'Saved' : 'Save')),
        ]),
      ])),
    ]))),
  ]);
}

class ImagePlaceholder extends StatelessWidget {
  const ImagePlaceholder({super.key, required this.label});
  final String label;
  @override
  Widget build(BuildContext context) => Container(color: const Color(0xffe9e4dc), alignment: Alignment.center, child: Semantics(label: label, child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [const Icon(Icons.image_outlined, color: muted), const SizedBox(height: 8), Text(label, textAlign: TextAlign.center, style: const TextStyle(color: muted, fontSize: 12))])));
}

class ContactScreen extends StatelessWidget {
  const ContactScreen({super.key, required this.name, required this.brief, required this.projectType, required this.onType, required this.onSend, required this.onEmail});
  final TextEditingController name, brief;
  final String projectType;
  final ValueChanged<String> onType;
  final VoidCallback onSend, onEmail;
  @override
  Widget build(BuildContext context) => PageFrame(children: [
    const SizedBox(height: 16), const SectionHeading('Start a project', 'Tell us what you need.', description: 'A few details are enough to start. Review and send your message in WhatsApp.'), const SizedBox(height: 26),
    TextField(controller: name, style: const TextStyle(fontSize: 16), textInputAction: TextInputAction.next, textCapitalization: TextCapitalization.words, decoration: const InputDecoration(labelText: 'Your name (optional)', border: OutlineInputBorder())),
    const SizedBox(height: 16), DropdownButtonFormField<String>(initialValue: projectType, decoration: const InputDecoration(labelText: 'Project type', border: OutlineInputBorder()), items: services.map((s) => DropdownMenuItem(value: s.title, child: Text(s.title))).toList(), onChanged: (value) { if (value != null) onType(value); }),
    const SizedBox(height: 16), TextField(controller: brief, style: const TextStyle(fontSize: 16), maxLines: 5, maxLength: 1200, textCapitalization: TextCapitalization.sentences, decoration: const InputDecoration(labelText: 'Your project idea', hintText: 'What would you like to build?', alignLabelWithHint: true, border: OutlineInputBorder())),
    const SizedBox(height: 10), FilledButton.icon(onPressed: onSend, icon: const Icon(Icons.arrow_outward, size: 18), label: const Text('Prepare WhatsApp message')),
    const SizedBox(height: 12), const Text('Nothing is sent automatically. Your message opens in WhatsApp for you to review and send. Avoid sharing passwords or sensitive data.', style: TextStyle(color: muted, fontSize: 13, height: 1.55)),
    const SizedBox(height: 32), const Divider(), const SizedBox(height: 16), const Text('Prefer email?', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700)), const SizedBox(height: 5), const Text('altrawaretechnology@gmail.com', style: TextStyle(color: muted)), Align(alignment: Alignment.centerLeft, child: TextButton.icon(onPressed: onEmail, icon: const Icon(Icons.mail_outline), label: const Text('Open email app'))),
  ]);
}
