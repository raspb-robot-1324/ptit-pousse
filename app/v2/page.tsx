import { redirect } from 'next/navigation';

// Prerendered, Vercel serves this 307 without its Location header.
export const dynamic = 'force-dynamic';

export default function V2Root() {
  redirect('/v2/index.html');
}
