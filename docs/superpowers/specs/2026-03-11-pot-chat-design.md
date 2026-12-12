# Pot chat design (2026-03-11)

## Goal
Users converse with P’tit Pousse from the Flutter app; short replies appear as a speech bubble on the pot LCD.

## Architecture
1. Flutter chat (text + dictate) → `POST https://www.ptit-pousse.com/api/pot-chat`
2. Vercel route → OpenRouter **free** model (`OPENROUTER_MODEL`, default `recursive/flint-v1.1:free`, with Gemma/Liquid fallbacks; reject meta/planning leaks)
3. Reply (≤80 chars) returned to app → BLE write to pot → bubble overlay ~20s (face frozen underneath)

API key: `OPENROUTER_API_KEY` on Vercel only.

## Daily limit
- **100 messages / UTC day / deviceId**
- Counter in Supabase `pot_chat_daily (device_id, day, count)`
- Over limit: HTTP 429, pot-friendly copy; no model call

## Safeguards
- Fixed system persona; user text wrapped as untrusted DATA
- Reject jailbreak / role-override patterns
- Max input 200 chars; strip controls; ASCII-lean output for LCD
- No tools/browsing; temperature low

## Firmware
- BLE char `…c3da` WRITE UTF-8 chat text
- After each face blit, draw bubble if message active

## Deploy checklist
1. Apply `supabase/migrations/20260312_pot_chat_daily.sql` on the production Supabase project
2. Set Vercel env: `OPENROUTER_API_KEY`, optional `OPENROUTER_MODEL`, `NEXT_PUBLIC_SITE_URL`
3. Flash firmware with chat characteristic; update Flutter companion app
