import { tr, pageUrl } from '@/squishy/language';
import type { ReactNode } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { pageMeta } from '@/squishy/frame';
import { base, passCents, cents, rareCents, usd } from '@/squishy/catalog';
import { packs } from '@/squishy/draw';
import { passSummary } from '@/squishy/seo';
import { studioFaq } from '@/squishy/studio-page';

function pricingSchema() {
  const offer = (name: string, price: number, description: string) => ({
    '@type': 'Offer',
    name,
    description,
    price: (price / 100).toFixed(2),
    priceCurrency: 'USD',
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: tr('Squishy pricing'),
    url: base + pageUrl('/pricing'),
    itemListElement: [
      offer('Free play', 0, tr('Free')),
      offer(
        tr('Squishy Pass'),
        passCents,
        tr('All premium toys and all future regular releases.')
      ),
      ...packs.map((p) =>
        offer(
          tr('{0}-draw pack', p.count),
          p.cents,
          tr('Rare squishy blind-box draws.')
        )
      ),
      offer(
        tr('Classic Advent gift'),
        cents,
        tr('One digital gift for a friend.')
      ),
      offer(
        tr('Rare Advent gift'),
        rareCents,
        tr('One rare digital gift for a friend.')
      ),
      offer(tr('Squishy Studio'), 990, tr('3 photo-to-squishy generations.')),
    ],
  };
}

export const Route = createFileRoute('/pricing')({
  head: () => ({
    ...pageMeta(
      tr('Pricing – What Squishy Costs'),
      '/pricing',
      tr(
        'All SquishyGame prices in one place: free play, the one-time $4.99 pass, blind-box draw packs, Advent gifts and Studio credits. No subscriptions.'
      ),
      '/og/home.png',
      tr('squishy pricing, squishy game price, how much does squishy cost')
    ),
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(pricingSchema()),
      },
    ],
  }),
  component: Pricing,
});
function Item({ head, children }: { head: string; children: ReactNode }) {
  return (
    <li>
      <b>{head}</b>
      {children}
    </li>
  );
}
function Pricing() {
  return (
    <div className="pricing">
      <p className="pricing-note">
        {tr(
          'Everything on SquishyGame is a one-time purchase. There are no subscriptions and no recurring charges.'
        )}
      </p>

      <section className="panel info" id="free">
        <h2>
          {tr('Free play')} · {tr('Free')}
        </h2>
        <ul>
          <Item head={tr('Free')}>
            {tr(
              'Play with Dumpling, Strawberry and Kitty at no cost, right in your browser.'
            )}
          </Item>
          <Item head={tr('Free')}>
            {tr('Your first rare blind-box draw is free.')}
          </Item>
          <Item head={tr('Free')}>
            {tr('No account needed to start playing.')}
          </Item>
        </ul>
      </section>

      <section className="panel info" id="pass">
        <h2>
          {tr('Squishy Pass')} · {usd(passCents)}
        </h2>
        <ul>
          <Item head={tr('What it unlocks')}>{passSummary()}</Item>
          <Item head={tr('Billing')}>
            {tr('One-time payment. No subscription, no renewal.')}
          </Item>
          <Item head={tr('Validity')}>
            {tr(
              'Valid for as long as we operate the Service. Restore anytime with your checkout email.'
            )}
          </Item>
        </ul>
      </section>

      <section className="panel info" id="draws">
        <h2>{tr('Blind-box draw packs')}</h2>
        <p>{tr('One-time packs for the rare squishy draw:')}</p>
        <ul>
          {packs.map((p) => (
            <Item key={p.count} head={usd(p.cents)}>
              {tr('{0} draws', p.count)}
            </Item>
          ))}
          <Item head={tr('Good to know')}>
            {tr(
              'Draws can be empty or repeat a toy. Odds for each rare toy are published in the rarity guide.'
            )}
          </Item>
        </ul>
      </section>

      <section className="panel info" id="gifts">
        <h2>{tr('Advent gifts')}</h2>
        <p>{tr('One-time gifts hidden behind a friend’s calendar doors:')}</p>
        <ul>
          <Item head={usd(cents)}>{tr('Classic digital gift')}</Item>
          <Item head={usd(rareCents)}>{tr('Rare digital gift')}</Item>
          <Item head={tr('Good to know')}>
            {tr(
              'Both are digital: the toy plays in the browser and nothing is shipped.'
            )}
          </Item>
        </ul>
      </section>

      <section className="panel info" id="studio">
        <h2>
          {tr('Squishy Studio')} · {usd(990)}
        </h2>
        <ul>
          <Item head={tr('Billing')}>{studioFaq()[1][1]}</Item>
        </ul>
      </section>

      <section className="panel info" id="refunds">
        <h2>{tr('Refunds and charges')}</h2>
        <p>
          {tr(
            'All prices are in USD and charged through Stripe at checkout. Duplicate charges and entirely unused Studio credits within 7 days are fully refunded; other digital purchases are generally non-refundable because they are delivered immediately.'
          )}
        </p>
        <p>
          <a href={pageUrl('/terms')}>
            {tr('Full payment and refund details are in the Terms of Service.')}
          </a>
        </p>
      </section>
    </div>
  );
}
