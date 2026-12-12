import { NextResponse, type NextRequest } from 'next/server';
import {
  DAILY_LIMIT,
  MAX_INPUT_CHARS,
  POT_SYSTEM_PROMPT,
  extractAssistantText,
  looksLikeInjection,
  looksLikeMetaLeak,
  sanitizeModelReply,
  sanitizeUserText,
  wrapUserData,
} from '@/lib/pot-chat/prompt';
import { consumeDailyQuota } from '@/lib/pot-chat/quota';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Free chat models — try stronger ones first; skip weak models that leak planning text.
const DEFAULT_MODEL = 'recursive/flint-v1.1:free';
const FALLBACK_MODELS = [
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'liquid/lfm-3-1.7b:free',
];

type Body = {
  message?: unknown;
  deviceId?: unknown;
  locale?: unknown;
};

async function callOpenRouter(opts: {
  key: string;
  model: string;
  site: string;
  message: string;
}): Promise<{ ok: true; raw: string; model: string } | { ok: false; status: number; detail: string }> {
  const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${opts.key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': opts.site,
      'X-Title': 'Ptit Pousse Pot Chat',
    },
    body: JSON.stringify({
      model: opts.model,
      temperature: 0.7,
      // Free models often spend tokens on hidden reasoning first
      max_tokens: 280,
      messages: [
        { role: 'system', content: POT_SYSTEM_PROMPT },
        { role: 'user', content: wrapUserData(opts.message) },
      ],
    }),
  });

  if (!orRes.ok) {
    const detail = await orRes.text().catch(() => '');
    return { ok: false, status: orRes.status, detail };
  }

  const data = (await orRes.json()) as {
    model?: string;
    choices?: { message?: unknown; finish_reason?: string }[];
  };
  const raw = extractAssistantText(data.choices?.[0]?.message);
  if (!raw.trim()) {
    console.error(
      '[pot-chat empty]',
      data.model ?? opts.model,
      data.choices?.[0]?.finish_reason,
      JSON.stringify(data.choices?.[0]?.message ?? null).slice(0, 400),
    );
    return { ok: false, status: 502, detail: 'empty_content' };
  }
  if (looksLikeMetaLeak(raw)) {
    console.error('[pot-chat meta]', data.model ?? opts.model, raw.slice(0, 200));
    return { ok: false, status: 502, detail: 'meta_leak' };
  }
  return { ok: true, raw, model: data.model ?? opts.model };
}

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

  const preferred = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
  const models = [preferred, ...FALLBACK_MODELS.filter((m) => m !== preferred)];
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ptit-pousse.com';

  let lastStatus = 502;
  let lastDetail = '';
  for (const model of models) {
    const result = await callOpenRouter({ key, model, site, message });
    if (result.ok) {
      const reply = sanitizeModelReply(result.raw);
      return NextResponse.json({
        reply,
        remaining: quota.remaining,
        limit: DAILY_LIMIT,
        limited: false,
      });
    }
    lastStatus = result.status;
    lastDetail = result.detail;
    console.error(
      '[pot-chat openrouter]',
      model,
      result.status,
      result.detail.slice(0, 300),
    );
    // Only fall through on rate-limit / unavailable / empty; stop on auth errors
    if (result.status === 401 || result.status === 403) break;
  }

  if (lastStatus === 429) {
    return NextResponse.json(
      { error: 'Too many leaf-chatters right now. Try again in a minute.' },
      { status: 503 },
    );
  }

  console.error('[pot-chat exhausted]', lastStatus, lastDetail.slice(0, 300));
  return NextResponse.json({ error: 'The pot is quiet right now.' }, { status: 502 });
}
