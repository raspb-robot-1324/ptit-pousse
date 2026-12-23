/* The cart. It shares its saved data (pp.cart.v2) and its API with the order pages in
   app/[locale], so both see the same cart.
   Prices here are for display only: the server sets what Stripe charges, from lib/product-data.ts
   and lib/site-config.ts. If you change a price there, change it here too. */
const KEY = 'pp.cart.v2', $ = s => document.querySelector(s);
const PRODUCTS = {
  A: { variantName: 'Core', sku: 'CORE', unitCents: 1999, model: 'core' },
  B: { variantName: 'Screen', sku: 'SCREEN', unitCents: 3499, model: 'screen', waitlist: true },
  C: { variantName: 'Custom', fr: 'Sur mesure', sku: 'CUSTOM', unitCents: 2499, model: 'core' } };
/* widths a custom pot comes in, as in lib/commerce/custom.ts */
const SIZE = { min: 10, max: 22, step: 0.5 };
const sizeOk = n => typeof n === 'number' && n >= SIZE.min && n <= SIZE.max && Number.isInteger(n / SIZE.step);
const EXTRA = { most: 500, round: 50 };
const customCents = w => PRODUCTS.C.unitCents + Math.round((w - SIZE.min) / (SIZE.max - SIZE.min) * (EXTRA.most / EXTRA.round)) * EXTRA.round;
const SHIPPING = [
  { id: 'mtl', cents: 0, en: ['Montréal pickup', 'You pick a time next'], fr: ['Ramassage à Montréal', 'Vous choisissez l’heure ensuite'] },
  { id: 'ca', cents: 1400, en: ['Canada Post, tracked', '3–8 business days'], fr: ['Postes Canada, avec suivi', '3 à 8 jours ouvrables'] },
  { id: 'us', cents: 2200, en: ['US, tracked', '6–10 business days'], fr: ['États-Unis, avec suivi', '6 à 10 jours ouvrables'] }];

/* Core sets, as in lib/commerce/bundles.ts */
const SETS = [[3, 4499], [2, 3499]];
export const coreCents = n => { let sum = 0; for (const [size, cents] of [...SETS, [1, PRODUCTS.A.unitCents]]) { sum += Math.floor(n / size) * cents; n %= size; } return sum; };
const lineCents = l => l.variantId === 'A' ? coreCents(l.qty) : l.variantId === 'C' ? customCents(l.sizeCm) * l.qty : PRODUCTS[l.variantId].unitCents * l.qty;
const isFr = () => document.documentElement.lang.startsWith('fr'), t = (en, fr) => isFr() ? fr : en;
const page = path => (isFr() ? '/fr' : '') + path;
export const money = c => new Intl.NumberFormat(isFr() ? 'fr-CA' : 'en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100);

let cart = { lines: [], shippingId: 'mtl' }, pending = false;
function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    cart.lines = (Array.isArray(s.lines) ? s.lines : []).filter(l => PRODUCTS[l.variantId] && Number.isInteger(l.qty) && l.qty > 0 && (l.variantId !== 'C' || sizeOk(l.sizeCm)));
    if (SHIPPING.some(x => x.id === s.shippingId)) cart.shippingId = s.shippingId;
  } catch { /* a damaged draft is not worth a broken page */ }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode */ } paint(); }
function add(id, qty = 1) {
  const p = PRODUCTS[id], key = `${id}:pla`, line = cart.lines.find(l => l.key === key);
  if (line) line.qty = Math.min(99, line.qty + qty);
  else cart.lines.push({ key, variantId: id, variantName: p.variantName, sku: p.sku, finishId: 'pla', finishName: p.waitlist ? 'Waitlist · PLA' : 'PLA', unitCents: p.unitCents, qty: Math.min(99, qty), model: p.model });
}
function setQty(key, qty) { cart.lines = qty < 1 ? cart.lines.filter(l => l.key !== key) : cart.lines.map(l => l.key === key ? { ...l, qty: Math.min(99, qty) } : l); save(); }

/* what this many Cores save, and the next set price */
function deal(n) {
  const saved = PRODUCTS.A.unitCents * n - coreCents(n), next = SETS.find(s => s[0] === n + 1);
  return [saved > 0 && t(`You save ${money(saved)}.`, `Vous économisez ${money(saved)}.`), next && t(`${next[0]} for ${money(next[1])}.`, `${next[0]} pour ${money(next[1])}.`)].filter(Boolean).join(' ');
}

/* ───────── drawing ───────── */
const box = $('#cart'), form = $('#cart form'), list = $('#cart ul');
const pot = screen => `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 27C39 14 30 7 17 8C19 20 28 25 40 27ZM41 27C41 12 50 3 66 4C65 18 55 26 41 27Z" fill="#3f9a2e"/><path d="M11 28h58l-3 34H14z" fill="#f3e8da"/><path d="M50 28h19l-3 34H50z" fill="#dfcfb8"/><path d="M19 62h42l-2 12H21z" fill="#cfbb9e"/>${screen ? '<circle cx="31" cy="45" r="10" fill="#a4e34f" stroke="#17290c" stroke-width="2"/><path d="M26 43q2-3 4 0M33 43q2-3 4 0M28 48q3 3 6 0" fill="none" stroke="#17290c" stroke-width="1.8" stroke-linecap="round"/>' : ''}</svg>`;
function paint() {
  const pay = cart.lines.filter(l => !PRODUCTS[l.variantId].waitlist), wait = cart.lines.filter(l => PRODUCTS[l.variantId].waitlist);
  const count = cart.lines.reduce((n, l) => n + l.qty, 0), sub = pay.reduce((n, l) => n + lineCents(l), 0), ship = SHIPPING.find(s => s.id === cart.shippingId);
  const open = $('#cart-open'); open.dataset.n = count || ''; open.setAttribute('aria-label', t(`Open cart, ${count} item${count === 1 ? '' : 's'}`, `Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`));
  $('#cart h2').textContent = t('Your cart', 'Votre panier'); $('#cart-close').setAttribute('aria-label', t('Close cart', 'Fermer le panier'));

  const held = document.activeElement?.dataset?.act;
  list.innerHTML = cart.lines.map(l => { const p = PRODUCTS[l.variantId], id = l.variantId, key = l.key, title = t(p.variantName, p.fr || p.variantName), wide = l.sizeCm ? `${l.sizeCm.toLocaleString(isFr() ? 'fr-CA' : 'en-CA')}\u00a0cm ${t('wide', 'de large')}` : '', name = wide ? `${title}, ${wide}` : title; return `<li>${pot(id === 'B')}<div><h3>${title}</h3><div class="qty">
    <button type="button" data-act="${key}-" aria-label="${t('One fewer', 'Un de moins')} ${name}">−</button><output>${l.qty}</output><button type="button" data-act="${key}+" aria-label="${t('One more', 'Un de plus')} ${name}"${l.qty >= 99 ? ' disabled' : ''}>+</button></div>${p.waitlist ? '' : `<small class="deal">${wide ? `${wide}. ${t('Ready in 5 days.', 'Prêt en 5 jours.')}` : deal(l.qty)}</small>`}</div>
    <strong>${p.waitlist ? t('Waitlist', 'Liste d’attente') : money(lineCents(l))}</strong></li>`; }).join('');
  if (held) (list.querySelector(`[data-act="${held}"]`) || $('#cart-close')).focus();

  $('#cart-empty').hidden = !!count; $('#cart-empty p').textContent = t('Nothing in here yet.', 'Rien ici pour l’instant.'); $('#cart-empty button').textContent = t('Add a Core', 'Ajouter un Core');
  form.hidden = !count;
  const shipBox = $('#cart-ship'); shipBox.hidden = !pay.length; shipBox.querySelector('legend').textContent = t('Delivery', 'Livraison');
  shipBox.querySelector('div').innerHTML = SHIPPING.map(s => { const [name, note] = t(s.en, s.fr); return `<label><input type="radio" name="ship" value="${s.id}"${s.id === cart.shippingId ? ' checked' : ''}><span>${name}<small>${note}</small></span><b>${s.cents ? money(s.cents) : t('Free', 'Gratuit')}</b></label>`; }).join('');
  const total = $('#cart-total'); total.hidden = !pay.length; total.innerHTML = `<span>Total<small>${t('Taxes, if any, are shown at checkout.', 'Les taxes, s’il y a lieu, s’affichent au paiement.')}</small></span><b>${money(sub + ship.cents)} <small>CAD</small></b>`;

  /* pickup asks for these details on its own page; other orders that include a Screen ask here */
  const ask = pay.length && wait.length && cart.shippingId !== 'mtl', w = $('#cart-wait'); w.hidden = w.disabled = !ask;
  $('#cart-note').hidden = !wait.length; $('#cart-note').textContent = t('Screen joins the waitlist. You are not charged for it today.', 'Le Screen rejoint la liste d’attente. Il n’est pas facturé aujourd’hui.');
  w.querySelector('legend').textContent = t('Who is the Screen for?', 'Pour qui est le Screen ?');
  [['name', 'Name', 'Nom'], ['email', 'Email', 'Courriel'], ['phone', 'Phone', 'Téléphone']].forEach(([n, en, f]) => w.querySelector(`[data-l=${n}]`).textContent = t(en, f));

  const go = $('#cart-go'); go.disabled = pending;
  go.textContent = pending ? t('Opening secure checkout…', 'Ouverture du paiement sécurisé…') : !pay.length ? t('Join the waitlist', 'Rejoindre la liste d’attente') : cart.shippingId === 'mtl' ? t('Pick a time', 'Choisir un créneau') : t('Go to checkout', 'Passer au paiement');
}
const fail = msg => { const e = $('#cart-error'); e.textContent = msg || ''; e.hidden = !msg; };
function open() { read(); fail(); paint(); if (!box.open) box.showModal(); }

/* ───────── actions ───────── */
$('#cart-open').onclick = open; $('#cart-close').onclick = () => box.close();
box.addEventListener('click', e => { if (e.target === box) box.close(); });
list.addEventListener('click', e => { const act = e.target.closest('button')?.dataset.act; if (!act) return; const key = act.slice(0, -1), l = cart.lines.find(x => x.key === key); if (l) setQty(key, l.qty + (act.endsWith('+') ? 1 : -1)); });
$('#cart-ship').addEventListener('change', e => { cart.shippingId = e.target.value; fail(); save(); $(`#cart-ship [value=${cart.shippingId}]`).focus(); });
$('#cart-empty button').onclick = () => { read(); add('A'); save(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; e.preventDefault(); read(); if (!('buy' in b.dataset) || !cart.lines.some(l => l.variantId === b.dataset.add)) add(b.dataset.add, +b.dataset.qty || 1); save(); open(); });
document.addEventListener('cart:add', e => { read(); for (const [id, n] of Object.entries(e.detail)) if (n) add(id, n); save(); open(); });

form.addEventListener('submit', async e => {
  e.preventDefault(); if (pending) return; fail();
  const pay = cart.lines.some(l => !PRODUCTS[l.variantId].waitlist), wait = cart.lines.find(l => PRODUCTS[l.variantId].waitlist);
  if (!pay) return location.assign(page('/waitlist/'));
  if (cart.shippingId === 'mtl') return location.assign(page('/pickup/'));
  pending = true; paint();
  try {
    const f = new FormData(form), body = { lines: cart.lines.map(l => ({ variantId: l.variantId, qty: l.qty, sizeCm: l.sizeCm })), shippingId: cart.shippingId, locale: isFr() ? 'fr' : 'en' };
    if (wait) body.waitlist = { name: f.get('name'), email: f.get('email'), phone: f.get('phone'), quantity: wait.qty, note: '' };
    const res = await fetch('/api/checkout/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(isFr() ? '' : data.error);
    location.assign(data.url);
  } catch (err) {
    pending = false; paint(); fail(err instanceof TypeError || !err.message ? t('Checkout is unavailable right now. Your cart is saved, so please try again in a moment.', 'Le paiement est indisponible pour le moment. Votre panier est conservé, réessayez dans un instant.') : err.message);
  }
});

/* back from Stripe, or a change in another tab */
addEventListener('pageshow', () => { pending = false; read(); paint(); });
addEventListener('storage', e => { if (e.key === KEY) { read(); paint(); } });
read(); paint();
