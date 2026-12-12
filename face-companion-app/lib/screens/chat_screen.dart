import 'package:flutter/material.dart';
import 'package:speech_to_text/speech_to_text.dart';

import '../ble/face_ble.dart';
import '../chat/pot_chat_api.dart';
import '../theme.dart';

class ChatMessage {
  final String text;
  final bool fromUser;
  final DateTime at;

  ChatMessage({required this.text, required this.fromUser})
      : at = DateTime.now();
}

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key, required this.ble});

  final FaceBleController ble;

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _api = PotChatApi();
  final _controller = TextEditingController();
  final _scroll = ScrollController();
  final _speech = SpeechToText();
  final List<ChatMessage> _messages = [];

  bool _sending = false;
  bool _listening = false;
  bool _speechReady = false;
  String? _statusHint;
  int? _remaining;

  @override
  void initState() {
    super.initState();
    _initSpeech();
  }

  Future<void> _initSpeech() async {
    try {
      _speechReady = await _speech.initialize(
        onError: (_) {
          if (mounted) setState(() => _listening = false);
        },
        onStatus: (s) {
          if (s == 'done' || s == 'notListening') {
            if (mounted) setState(() => _listening = false);
          }
        },
      );
    } catch (_) {
      _speechReady = false;
    }
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _controller.dispose();
    _scroll.dispose();
    _speech.stop();
    super.dispose();
  }

  Future<void> _toggleListen() async {
    if (!_speechReady) {
      setState(() => _statusHint = 'Dictation unavailable on this device');
      return;
    }
    if (_listening) {
      await _speech.stop();
      setState(() => _listening = false);
      return;
    }
    setState(() => _listening = true);
    await _speech.listen(
      onResult: (r) {
        _controller.text = r.recognizedWords;
        _controller.selection = TextSelection.fromPosition(
          TextPosition(offset: _controller.text.length),
        );
      },
      listenOptions: SpeechListenOptions(
        listenFor: const Duration(seconds: 20),
        pauseFor: const Duration(seconds: 3),
        partialResults: true,
      ),
    );
  }

  Future<void> _send() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _sending) return;
    if (_listening) {
      await _speech.stop();
      _listening = false;
    }

    setState(() {
      _sending = true;
      _statusHint = null;
      _messages.add(ChatMessage(text: text, fromUser: true));
      _controller.clear();
    });
    _scrollToEnd();

    final result = await _api.send(
      message: text,
      deviceId: widget.ble.deviceId,
    );

    if (!mounted) return;

    if (result.ok) {
      final reply = result.reply!;
      setState(() {
        _messages.add(ChatMessage(text: reply, fromUser: false));
        _remaining = result.remaining;
        _sending = false;
      });
      _scrollToEnd();
      if (widget.ble.isConnected) {
        try {
          await widget.ble.sendChatBubble(reply);
        } catch (_) {
          if (mounted) {
            setState(() => _statusHint = 'Reply ready — could not reach pot BLE');
          }
        }
      } else {
        setState(() => _statusHint = 'Connect to the pot to show the bubble');
      }
    } else {
      setState(() {
        _sending = false;
        _remaining = result.remaining;
        _statusHint = result.error ?? 'Something went wrong';
        if (result.limited) {
          _messages.add(ChatMessage(
            text: result.error ?? 'I need a nap. Come back tomorrow.',
            fromUser: false,
          ));
        }
      });
      _scrollToEnd();
    }
  }

  void _scrollToEnd() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scroll.hasClients) return;
      _scroll.animateTo(
        _scroll.position.maxScrollExtent + 80,
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeOut,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final connected = widget.ble.isConnected;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Talk to pot'),
        actions: [
          if (_remaining != null)
            Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Center(
                child: Text(
                  '$_remaining left',
                  style: const TextStyle(color: FaceTheme.muted, fontSize: 13),
                ),
              ),
            ),
        ],
      ),
      body: Column(
        children: [
          if (!connected)
            Material(
              color: FaceTheme.panel,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                child: Row(
                  children: const [
                    Icon(Icons.bluetooth_disabled, color: FaceTheme.muted, size: 18),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Not connected — chat still works; bubble needs BLE',
                        style: TextStyle(color: FaceTheme.muted, fontSize: 13),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          Expanded(
            child: _messages.isEmpty
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.all(32),
                      child: Text(
                        'Say hi to P\'tit Pousse.\nShort replies show on the pot.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: FaceTheme.muted, height: 1.4),
                      ),
                    ),
                  )
                : ListView.builder(
                    controller: _scroll,
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
                    itemCount: _messages.length,
                    itemBuilder: (context, i) {
                      final m = _messages[i];
                      return Align(
                        alignment: m.fromUser
                            ? Alignment.centerRight
                            : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 10,
                          ),
                          constraints: BoxConstraints(
                            maxWidth: MediaQuery.of(context).size.width * 0.78,
                          ),
                          decoration: BoxDecoration(
                            color: m.fromUser
                                ? FaceTheme.mint.withOpacity(0.18)
                                : FaceTheme.panel,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: m.fromUser
                                  ? FaceTheme.mint.withOpacity(0.35)
                                  : FaceTheme.muted.withOpacity(0.25),
                            ),
                          ),
                          child: Text(
                            m.text,
                            style: TextStyle(
                              color: m.fromUser ? FaceTheme.mint : FaceTheme.mint,
                              height: 1.35,
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
          if (_statusHint != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 6),
              child: Text(
                _statusHint!,
                style: const TextStyle(color: FaceTheme.muted, fontSize: 13),
              ),
            ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(12, 4, 12, 12),
              child: Row(
                children: [
                  IconButton(
                    tooltip: _listening ? 'Stop' : 'Dictate',
                    onPressed: _sending ? null : _toggleListen,
                    icon: Icon(
                      _listening ? Icons.mic : Icons.mic_none,
                      color: _listening ? FaceTheme.mint : FaceTheme.muted,
                    ),
                  ),
                  Expanded(
                    child: TextField(
                      controller: _controller,
                      enabled: !_sending,
                      maxLength: 200,
                      textInputAction: TextInputAction.send,
                      onSubmitted: (_) => _send(),
                      decoration: InputDecoration(
                        hintText: _listening ? 'Listening…' : 'Message the pot',
                        counterText: '',
                        filled: true,
                        fillColor: FaceTheme.panel,
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(18),
                          borderSide: BorderSide.none,
                        ),
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 12,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),
                  IconButton.filled(
                    onPressed: _sending ? null : _send,
                    style: IconButton.styleFrom(
                      backgroundColor: FaceTheme.mint,
                      foregroundColor: FaceTheme.bg,
                    ),
                    icon: _sending
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: FaceTheme.bg,
                            ),
                          )
                        : const Icon(Icons.send),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
