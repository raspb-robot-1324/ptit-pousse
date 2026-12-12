import { NextResponse, type NextRequest } from 'next/server';
import {
  DAILY_LIMIT,
  MAX_INPUT_CHARS,
  POT_SYSTEM_PROMPT,
  extractAssistantText,
  looksLikeInjection,
  sanitizeModelReply,
  sanitizeUserText,
  wrapUserData,
} from '@/lib/pot-chat/prompt';
import { consumeDailyQuota } from '@/lib/pot-chat/quota';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Concrete free chat model (openrouter/free often routes to reasoning
// models that spend the whole max_tokens budget and return empty content).
const DEFAULT_MODEL = 'google/gemma-4-31b-it:free';

type Body = {
  message?: unknown;
  deviceId?: unknown;
  locale?: unknown;
};

export async function POST(req: NextRequest) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    return NextResponse.json({ error: 'Chat is not configured yet.' }, { status: 503 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const deviceId =
    typeof body.deviceId === 'string' ? body.deviceId.trim().slice(0, 80) : '';
  if (!deviceId || !/^[a-zA-Z0-9_-]+$/.test(deviceId)) {
    return NextResponse.json({ error: 'Missing device id.' }, { status: 400 });
  }

  const rawMsg = typeof body.message === 'string' ? body.message : '';
  const message = sanitizeUserText(rawMsg);
  if (message.length < 1) {
    return NextResponse.json({ error: 'Say something first.' }, { status: 400 });
  }
  if (rawMsg.length > MAX_INPUT_CHARS * 2) {
    return NextResponse.json({ error: 'Message too long.' }, { status: 400 });
  }

  if (looksLikeInjection(message)) {
    return NextResponse.json({
      reply: 'Nice try, leaf-friend. Ask me about water or sun.',
      remaining: null,
      limited: false,
    });
  }

  let quota;
  try {
    quota = await consumeDailyQuota(deviceId);
  } catch (e) {
    console.error('[pot-chat quota]', e);
    return NextResponse.json({ error: 'Could not check daily limit.' }, { status: 503 });
  }

  if (!quota.ok) {
    if (quota.error === 'quota_unavailable' || quota.error === 'quota_busy') {
      return NextResponse.json({ error: 'Chat busy — try again.' }, { status: 503 });
    }
    return NextResponse.json(
      {
        error: 'I need a nap. Come back tomorrow.',
        remaining: 0,
        limit: DAILY_LIMIT,
        limited: true,
      },
      { status: 429 },
    );
  }

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ptit-pousse.com';

  const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': site,
      'X-Title': 'Ptit Pousse Pot Chat',
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      max_tokens: 120,
      messages: [
        { role: 'system', content: POT_SYSTEM_PROMPT },
        { role: 'user', content: wrapUserData(message) },
      ],
    }),
  });

  if (!orRes.ok) {
    const detail = await orRes.text().catch(() => '');
    console.error('[pot-chat openrouter]', orRes.status, detail.slice(0, 400));
    return NextResponse.json({ error: 'The pot is quiet right now.' }, { status: 502 });
  }

  const data = (await orRes.json()) as {
    model?: string;
    choices?: { message?: unknown; finish_reason?: string }[];
  };
  const raw = extractAssistantText(data.choices?.[0]?.message);
  if (!raw.trim()) {
    console.error(
      '[pot-chat empty]',
      data.model ?? model,
      data.choices?.[0]?.finish_reason,
      JSON.stringify(data.choices?.[0]?.message ?? null).slice(0, 400),
    );
  }
  const reply = sanitizeModelReply(raw);

  return NextResponse.json({
    reply,
    remaining: quota.remaining,
    limit: DAILY_LIMIT,
    limited: false,
  });
}
