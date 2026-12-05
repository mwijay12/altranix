import 'package:flutter/material.dart';

/// Local, rules-based preview; no model, backend, account or chat persistence.
class AssistantDemo extends StatefulWidget {
  const AssistantDemo({super.key, required this.onNavigate});
  final void Function(int) onNavigate;
  @override
  State<AssistantDemo> createState() => _AssistantDemoState();
}

class _AssistantDemoState extends State<AssistantDemo> {
  final input = TextEditingController();
  final messages = <({bool user, String text, int? screen})>[
    (user: false, text: 'Habari! Ask about services, prices, projects or contact. This demo uses prepared answers, not AI.', screen: null),
  ];
  @override
  void dispose() { input.dispose(); super.dispose(); }
  void send() {
    final text = input.text.trim();
    if (text.isEmpty) return;
    final q = text.toLowerCase();
    String reply;
    int? screen;
    if (RegExp(r'price|cost|pricing|bei|gharama|tsh').hasMatch(q)) {
      reply = 'Websites start from TSh 350,000, apps from TSh 800,000 and business systems from TSh 1,200,000. These are indicative, and final quotes depend on scope.'; screen = 1;
    } else if (RegExp(r'contact|whatsapp|wasiliana|mawasiliano|simu|email|quote|namba').hasMatch(q)) {
      reply = 'Prepare a project brief or email the team. Your brief is only sent when you choose to send it.'; screen = 3;
    } else if (RegExp(r'project|portfolio|work|kazi|faida|caretrack|uaut').hasMatch(q)) {
      reply = 'Explore selected work including Faida POS, UAUT Connect, AYMI and CareTrack.'; screen = 2;
    } else if (RegExp(r'service|website|app|system|huduma|tovuti|mfumo').hasMatch(q)) {
      reply = 'We build websites, apps and business systems. Explore our services and starting prices.'; screen = 1;
    } else {
      reply = 'I am a demo with prepared answers, not an AI yet. Ask about services, prices, projects or contact.'; screen = 3;
    }
    setState(() { messages.add((user: true, text: text, screen: null)); messages.add((user: false, text: reply, screen: screen)); input.clear(); });
  }
  @override
  Widget build(BuildContext context) => SafeArea(child: Padding(
    padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
    child: SizedBox(height: MediaQuery.sizeOf(context).height * .78, child: Column(children: [
      ListTile(leading: const CircleAvatar(child: Icon(Icons.auto_awesome_outlined)), title: const Text('Altraware guide'), subtitle: const Text('DEMO · PREPARED ANSWERS'), trailing: IconButton(tooltip: 'Close assistant', onPressed: () => Navigator.pop(context), icon: const Icon(Icons.close))),
      const Divider(height: 1),
      Expanded(child: ListView.builder(padding: const EdgeInsets.all(16), itemCount: messages.length, itemBuilder: (context, i) { final message = messages[i]; return Align(alignment: message.user ? Alignment.centerRight : Alignment.centerLeft, child: Container(constraints: const BoxConstraints(maxWidth: 310), margin: const EdgeInsets.only(bottom: 12), padding: const EdgeInsets.all(14), decoration: BoxDecoration(color: message.user ? const Color(0xffb83214) : const Color(0xfff3eee8), borderRadius: BorderRadius.circular(16)), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(message.text, style: TextStyle(color: message.user ? Colors.white : const Color(0xff141719), height: 1.45)), if (message.screen != null) TextButton(onPressed: () { Navigator.pop(context); widget.onNavigate(message.screen!); }, child: Text('Open ${['Home','Services','Work','Contact'][message.screen!]} →'))]))); })),
      Padding(padding: const EdgeInsets.fromLTRB(16, 8, 16, 16), child: Row(children: [Expanded(child: TextField(controller: input, textInputAction: TextInputAction.send, onSubmitted: (_) => send(), decoration: const InputDecoration(labelText: 'Ask a question', border: OutlineInputBorder()))), const SizedBox(width: 8), IconButton.filled(tooltip: 'Send question', onPressed: send, icon: const Icon(Icons.send_outlined))])),
    ])),
  ));
}
