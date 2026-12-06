import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'altraware_api.dart';

/// Studio assistant: uses live backend AI (/api/ai/chat) when signed in,
/// and falls back to local prepared answers when signed out or offline.
class AssistantDemo extends StatefulWidget {
  const AssistantDemo({super.key, required this.onNavigate});
  final void Function(int) onNavigate;
  @override
  State<AssistantDemo> createState() => _AssistantDemoState();
}

class _AssistantDemoState extends State<AssistantDemo> {
  final input = TextEditingController();
  final messages = <({bool user, String text, int? screen})>[
    (
      user: false,
      text: 'Habari! Ask about services, prices, projects or contact. Sign in under Studio Admin for live AI.',
      screen: null,
    ),
  ];
  bool _sending = false;

  bool get _signedInAdmin =>
      Firebase.apps.isNotEmpty &&
      FirebaseAuth.instance.currentUser != null &&
      AltrawareApi.isAllowedAdminEmail(FirebaseAuth.instance.currentUser?.email);

  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }

  ({String reply, int? screen}) _localFallback(String text) {
    final q = text.toLowerCase();
    if (RegExp(r'price|cost|pricing|bei|gharama|tsh').hasMatch(q)) {
      return (
        reply:
            'Websites start from TSh 350,000, apps from TSh 800,000 and business systems from TSh 1,200,000. These are indicative, and final quotes depend on scope.',
        screen: 1,
      );
    } else if (RegExp(r'contact|whatsapp|wasiliana|mawasiliano|simu|email|quote|namba').hasMatch(q)) {
      return (
        reply: 'Prepare a project brief or email the team. Your brief is only sent when you choose to send it.',
        screen: 3,
      );
    } else if (RegExp(r'project|portfolio|work|kazi|faida|caretrack|uaut').hasMatch(q)) {
      return (
        reply: 'Explore selected work including Faida POS, UAUT Connect, AYMI and CareTrack.',
        screen: 2,
      );
    } else if (RegExp(r'service|website|app|system|huduma|tovuti|mfumo').hasMatch(q)) {
      return (
        reply: 'We build websites, apps and business systems. Explore our services and starting prices.',
        screen: 1,
      );
    }
    return (
      reply: 'I am in offline guide mode. Ask about services, prices, projects or contact — or sign in for live AI.',
      screen: 3,
    );
  }

  Future<void> send() async {
    final text = input.text.trim();
    if (text.isEmpty || _sending) return;
    input.clear();
    setState(() {
      messages.add((user: true, text: text, screen: null));
      _sending = true;
    });

    if (_signedInAdmin) {
      try {
        final nonEmpty = messages.where((m) => m.text.isNotEmpty).toList();
        final recent = nonEmpty.length > 10 ? nonEmpty.sublist(nonEmpty.length - 10) : nonEmpty;
        final history = recent
            .map((m) => {'role': m.user ? 'user' : 'assistant', 'content': m.text})
            .toList();
        final res = await AltrawareApi.askAi([
          {
            'role': 'system',
            'content':
                'You are the Altraware Technology studio assistant in Dar es Salaam, Tanzania. Reply concisely in English or Kiswahili.',
          },
          ...history,
        ]);
        if (!mounted) return;
        setState(() {
          messages.add((user: false, text: '${res.content}\n\n— ${res.provider} (${res.model})', screen: null));
          _sending = false;
        });
        return;
      } catch (_) {
        // Fall through to local fallback if server is unreachable
      }
    }

    final fallback = _localFallback(text);
    if (!mounted) return;
    setState(() {
      messages.add((user: false, text: fallback.reply, screen: fallback.screen));
      _sending = false;
    });
  }

  @override
  Widget build(BuildContext context) => SafeArea(
        child: FractionallySizedBox(
          heightFactor: .88,
          child: Padding(
            padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
            child: Column(
              children: [
                ListTile(
                  leading: const CircleAvatar(child: Icon(Icons.auto_awesome_outlined)),
                  title: const Text('Altraware guide'),
                  subtitle: Text(_signedInAdmin ? 'LIVE AI · SECURE BACKEND' : 'DEMO · PREPARED ANSWERS'),
                  trailing: IconButton(
                    tooltip: 'Close assistant',
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                  ),
                ),
                const Divider(height: 1),
                Expanded(
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: messages.length,
                    itemBuilder: (context, i) {
                      final message = messages[i];
                      return Align(
                        alignment: message.user ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          constraints: const BoxConstraints(maxWidth: 310),
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: message.user ? const Color(0xffb83214) : const Color(0xfff3eee8),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                message.text,
                                style: TextStyle(
                                  color: message.user ? Colors.white : const Color(0xff141719),
                                  height: 1.45,
                                ),
                              ),
                              if (message.screen != null)
                                TextButton(
                                  onPressed: () {
                                    Navigator.pop(context);
                                    widget.onNavigate(message.screen!);
                                  },
                                  child: Text('Open ${['Home', 'Services', 'Work', 'Contact'][message.screen!]} →'),
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                  child: Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: input,
                          textInputAction: TextInputAction.send,
                          onSubmitted: (_) => send(),
                          decoration: const InputDecoration(
                            labelText: 'Ask a question',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      IconButton.filled(
                        tooltip: 'Send question',
                        onPressed: _sending ? null : send,
                        icon: _sending
                            ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                            : const Icon(Icons.send_outlined),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}
