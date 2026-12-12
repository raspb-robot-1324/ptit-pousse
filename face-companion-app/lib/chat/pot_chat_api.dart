import 'dart:convert';

import 'package:http/http.dart' as http;

class PotChatResult {
  final String? reply;
  final String? error;
  final int? remaining;
  final int? limit;
  final bool limited;
  final int statusCode;

  const PotChatResult({
    this.reply,
    this.error,
    this.remaining,
    this.limit,
    this.limited = false,
    this.statusCode = 200,
  });

  bool get ok => reply != null && reply!.isNotEmpty;
}

class PotChatApi {
  PotChatApi({this.baseUrl = 'https://www.ptit-pousse.com'});

  final String baseUrl;

  Future<PotChatResult> send({
    required String message,
    required String deviceId,
    String? locale,
  }) async {
    // Site uses Next.js trailingSlash: true — avoid 308 that drops POST body
    final uri = Uri.parse('$baseUrl/api/pot-chat/');
    try {
      final res = await http
          .post(
            uri,
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'message': message,
              'deviceId': deviceId,
              if (locale != null) 'locale': locale,
            }),
          )
          .timeout(const Duration(seconds: 25));

      Map<String, dynamic> body = {};
      try {
        body = jsonDecode(res.body) as Map<String, dynamic>;
      } catch (_) {}

      if (res.statusCode == 200) {
        final reply = '${body['reply'] ?? ''}'.trim();
        return PotChatResult(
          reply: reply.isEmpty ? null : reply,
          error: reply.isEmpty ? 'Empty reply' : null,
          remaining: (body['remaining'] as num?)?.toInt(),
          limit: (body['limit'] as num?)?.toInt(),
          limited: body['limited'] == true,
          statusCode: res.statusCode,
        );
      }

      return PotChatResult(
        error: '${body['error'] ?? 'Chat failed (${res.statusCode})'}',
        remaining: (body['remaining'] as num?)?.toInt(),
        limit: (body['limit'] as num?)?.toInt(),
        limited: body['limited'] == true || res.statusCode == 429,
        statusCode: res.statusCode,
      );
    } catch (e) {
      return PotChatResult(error: 'Network error', statusCode: 0);
    }
  }
}
