import Band, { Lines } from '@/components/order/Band';
import { policies, POLICY_UPDATED, type PolicyName } from '@/lib/content/policies';
import type { Locale } from '@/lib/i18n/ui';
import { siteConfig } from '@/lib/site-config';

/** Returns or privacy, laid out like a guide. */
export default function PolicyPage({ name, locale }: { name: PolicyName; locale: Locale }) {
  const fr = locale === 'fr';
  const p = policies[name][locale];
  const email = p.contact?.email ?? siteConfig.links.email;
  return (
    <article>
      <Band ground="lime" first>
        <Lines as="h1" lines={p.lines} />
        <p className="p-lede">{p.description}</p>
        <p className="p-min">{POLICY_UPDATED[locale]}</p>
      </Band>
      <div className="p-read o-cream">
        <nav aria-label={fr ? 'Dans cette page' : 'On this page'}>
          <ol>{p.sections.map((s, i) => <li key={s.heading}><a href={`#s${i + 1}`}>{s.heading}</a></li>)}</ol>
        </nav>
        <div className="p-body">
          {p.sections.map((s, i) => (
            <section key={s.heading} id={`s${i + 1}`}>
              <h2>{s.heading}</h2>
              {name === 'returns' && s.paragraphs?.map((t) => <p key={t}>{t}</p>)}
              {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
              {name === 'privacy' && s.paragraphs?.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
          <section>
            <h2>{fr ? 'Nous joindre' : 'Contact us'}</h2>
            {p.contact && <p>{p.contact.name}<br />{p.contact.role}</p>}
            <p><a className="o-link o-email" href={`mailto:${email}`}>{email}</a></p>
          </section>
        </div>
      </div>
    </article>
  );
}
