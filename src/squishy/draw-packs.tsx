import { tr, pageUrl } from '@/squishy/language';
import { useState } from 'react';
import { IconStarFilled, IconLock, IconCheck } from '@tabler/icons-react';
import { packs, drawRequest, type Wallet } from './draw';
import { rankOf } from './rarity';
import { rares, usd } from './catalog';

export function Join({ packs = false }: { packs?: boolean }) {
  const suffix = packs ? '?next=draw' : '';
  return (
    <div className="draw-join">
      <a className="primary" href={pageUrl('/auth/register' + suffix)}>
        {packs ? tr('Create account') : tr('Sign up & save')}
      </a>
      <a href={pageUrl('/auth/login' + suffix)}>{tr('Log in')}</a>
    </div>
  );
}

export function Packs({
  wallet,
  notice,
  onGuide,
}: {
  wallet: Wallet;
  notice: string;
  onGuide: () => void;
}) {
  const [active, select] = useState(() =>
    Math.max(
      0,
      packs.findIndex(
        (pack) =>
          String(pack.count) === sessionStorage.getItem('selected-draw-pack')
      )
    )
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [keys] = useState(() => packs.map(() => crypto.randomUUID()));
  const [showShop, toggle] = useState(false);
  const prize = rares.find((t) => t.id === wallet.unclaimed);
  async function checkout() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { url } = await drawRequest<{ url: string }>({
        action: 'checkout',
        count: packs[active].count,
        id: keys[active],
      });
      location.assign(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Checkout unavailable.'));
      setBusy(false);
    }
  }
  if (prize && !showShop)
    return (
      <div className="mystery pack-shop">
        <div className="game-caption">
          <div className="game-tag">
            ★ #{rankOf(prize)} · {tr(prize.tier)} ★
          </div>
          <h2>{tr(prize.name)}</h2>
          <p>
            {tr('Sign up or log in here to save your win to your collection.')}
          </p>
        </div>
        <img
          className="claim-toy"
          src={'/toys/' + prize.id + '.webp'}
          alt={tr(prize.name)}
        />
        <Join />
        <button className="again" type="button" onClick={() => toggle(true)}>
          {tr('No draws left · View packs')}
        </button>
      </div>
    );
  return (
    <div className="mystery pack-shop" data-testid="draw-packs">
      <div className="game-caption">
        <div className="game-tag">
          <IconStarFilled size={16} /> {tr('DRAW PACKS')}{' '}
          <IconStarFilled size={16} />
        </div>
        <h2>{tr('No draws left')}</h2>
        <p>
          {notice ||
            tr('Your free draw has been used. Pick a pack to play again.')}
        </p>
      </div>
      <div className="pack-options">
        {packs.map((pack, i) => (
          <button
            type="button"
            key={pack.count}
            disabled={busy}
            aria-pressed={active === i}
            onClick={() => {
              select(i);
              sessionStorage.setItem('selected-draw-pack', String(pack.count));
            }}
          >
            <img src="/toys/chest-1-sm.webp" alt="" />
            <strong>
              {pack.count} {tr('draws')}
            </strong>
            <span>{usd(pack.cents)}</span>
            {active === i && <IconCheck />}
          </button>
        ))}
      </div>
      <p className="pack-fine">
        {tr('One-time payment in USD · No subscription')}
        <br />
        {tr(
          'Each draw has a 1 in 3 chance. Boxes can be empty and toys can repeat. Virtual toys have no cash or transfer value.'
        )}{' '}
        <a
          href={pageUrl('/#rarity')}
          style={{ color: 'inherit' }}
          onClick={onGuide}
        >
          {tr('See all draw odds')}
        </a>
      </p>
      {wallet.member ? (
        <>
          <button
            type="button"
            className="primary"
            disabled={busy || !wallet.checkout}
            onClick={checkout}
          >
            <IconLock />
            {busy
              ? tr('Opening Stripe…')
              : tr('Buy') +
                ' ' +
                packs[active].count +
                ' ' +
                tr('draws ·') +
                ' ' +
                usd(packs[active].cents)}
          </button>
          {!wallet.checkout && (
            <p>{tr('Stripe checkout is currently unavailable.')}</p>
          )}
          {error && <p role="alert">{error}</p>}
        </>
      ) : (
        <>
          <p>{tr('Sign up or log in to buy draws for your account.')}</p>
          <Join packs />
        </>
      )}
    </div>
  );
}
