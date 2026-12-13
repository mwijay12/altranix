import 'package:flutter/material.dart';
import 'altraware_api.dart';

/// Public AI chat; no admin credentials or provider keys are held in the app.
class AssistantDemo extends StatefulWidget {
  const AssistantDemo({super.key, required this.onNavigate});
  final void Function(int) onNavigate;
  @override
  State<AssistantDemo> createState() => _AssistantDemoState();
}

class _AssistantDemoState extends State<AssistantDemo> {
  final input = TextEditingController();
  final scroll = ScrollController();
  final messages = <({bool user, String text})>[];
  bool sending = false;
  String? error;

  @override
  void dispose() { input.dispose(); scroll.dispose(); super.dispose(); }

  void _scrollDown() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && scroll.hasClients) {
        scroll.animateTo(scroll.position.maxScrollExtent,
          duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 200), curve: Curves.easeOut);
      }
    });
  }

  Future<void> send() async {
    final text = input.text.trim();
    if (text.isEmpty || sending) return;
    input.clear();
    setState(() { messages.add((user: true, text: text)); sending = true; error = null; });
    _scrollDown();
    try {
      final history = messages.length > 10 ? messages.sublist(messages.length - 10) : messages;
      final reply = await AltrawareApi.askPublicAi(history.map((m) => {'role': m.user ? 'user' : 'assistant', 'content': m.text}).toList());
      if (!mounted) return;
      setState(() => messages.add((user: false, text: reply)));
    } catch (_) {
      if (mounted) setState(() => error = 'AI is unavailable right now. Please try again or contact our team.');
    } finally {
      if (mounted) { setState(() => sending = false); _scrollDown(); }
    }
  }

  @override
  Widget build(BuildContext context) => SafeArea(
    child: FractionallySizedBox(
      heightFactor: .9,
      child: Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
        child: Column(children: [
          Container(padding: const EdgeInsets.fromLTRB(18, 12, 10, 12), decoration: const BoxDecoration(color: Color(0xff171719), borderRadius: BorderRadius.vertical(top: Radius.circular(24))), child: Row(children: [
            Container(width: 44, height: 44, decoration: BoxDecoration(color: const Color(0xfff5b398), borderRadius: BorderRadius.circular(15)), child: const Icon(Icons.auto_awesome, color: Color(0xff29201c))),
            const SizedBox(width: 12), const Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Altraware AI', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16)), SizedBox(height: 3), Text('YOUR STUDIO GUIDE · EN / SW', style: TextStyle(color: Color(0xffd4c9c1), fontSize: 10, letterSpacing: .4))])),
            IconButton(tooltip: 'Close assistant', color: Colors.white, onPressed: () => Navigator.pop(context), icon: const Icon(Icons.close)),
          ])),
          Expanded(child: ListView(controller: scroll, padding: const EdgeInsets.all(16), children: [
            _bubble('Habari! 👋 Ask me about our services, projects or starting prices. How can I help?', false),
            ...messages.map((m) => _bubble(m.text, m.user)),
            if (sending) _bubble('Thinking…', false),
            if (error != null) ...[
              Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text(error!, style: const TextStyle(color: Color(0xffa52d18)))),
              Align(alignment: Alignment.centerLeft, child: TextButton(onPressed: () { Navigator.pop(context); widget.onNavigate(3); }, child: const Text('Contact the team →'))),
            ],
          ])),
          if (messages.isEmpty) Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Row(children: [
            ActionChip(label: const Text('Services'), onPressed: () => setState(() => input.text = 'What services do you offer?')),
            const SizedBox(width: 8), ActionChip(label: const Text('Pricing'), onPressed: () => setState(() => input.text = 'What are your starting prices?')),
          ])),
          const Padding(padding: EdgeInsets.fromLTRB(16, 4, 16, 6), child: Text('Messages are sent to an AI provider. Please do not share sensitive information.', style: TextStyle(color: Color(0xff716861), fontSize: 10, height: 1.35))),
          Padding(padding: const EdgeInsets.fromLTRB(16, 4, 16, 16), child: Row(children: [
            Expanded(child: TextField(controller: input, maxLength: 1200, textInputAction: TextInputAction.send, onSubmitted: (_) => send(), decoration: InputDecoration(counterText: '', hintText: 'Ask us anything…', filled: true, fillColor: Colors.white, border: OutlineInputBorder(borderRadius: BorderRadius.circular(16))))),
            const SizedBox(width: 8), IconButton.filled(tooltip: 'Send question', onPressed: sending ? null : send, icon: sending ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.arrow_upward)),
          ])),
        ]),
      ),
    ),
  );

  Widget _bubble(String text, bool user) => Align(alignment: user ? Alignment.centerRight : Alignment.centerLeft,
    child: Container(constraints: const BoxConstraints(maxWidth: 310), margin: const EdgeInsets.only(bottom: 10), padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: user ? const Color(0xffbb4023) : const Color(0xffeee5dc), borderRadius: BorderRadius.circular(16)),
      child: Text(text, style: TextStyle(color: user ? Colors.white : const Color(0xff141719), height: 1.45))));
}
