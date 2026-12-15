import { useEffect, useState } from 'react';
import { IconLock, IconLockOpen, IconCheck } from '@tabler/icons-react';
import { passCents, passToys, usd, type Toy } from './catalog';
import { language, pageUrl, tr } from './language';

const previews: Partial<Record<Toy['id'], string>> = {
  duck: 'Bouncy rubber with a tiny squeak.',
  frog: 'Soft jelly with a deep squelch.',
  donut: 'Press the frosting and watch it slowly rise.',
  bunny: 'Fluffy stuffing with a gentle rustle.',
  peach: 'A soft gel center that holds your thumbprint.',
  soap: 'A crisp crackle under a layer of bubbles.',
  butter: 'Leave deep, slow-rising dents in buttery dough.',
  egg: 'Crack the shell to reveal the golden yolk.',
  capy: 'Squish those plush cheeks under a tiny orange.',
  paw: 'Poke the pink pads one at a time.',
  goldcube: 'Firm gel, golden sparkles and a slow return.',
  crystal: 'Tiny beads crackle beneath the shimmer.',
  magma: 'Press deeper to widen the glowing cracks.',
  puff: 'Surprise colors and a quick rubbery bounce.',
  drop: 'Stretch a drop of starry, glowing gel.',
  mysterybao: 'A surprise swirl of color in soft, pleated dough.',
};

type Access = {
  active: boolean;
  member: boolean;
  account: boolean;
  claimable: boolean;
};
export async function passRequest(
  body: object
): Promise<Access & { url?: string }> {
  const response = await fetch('/api/pass', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok)
    throw Error(
      response.status === 429
        ? tr('Too many attempts. Try again in 15 minutes.')
        : tr('Please try again.')
    );
  return response.json();
}
export function PassPanel({
  active,
  open,
}: {
  active: boolean;
  open: (toy: Toy) => void;
}) {
  return (
    <div className="pass-promo">
      <div className="pass-lineup">
        {passToys.slice(5).map((t) => (
          <button
            type="button"
            key={t.id}
            aria-label={tr('Preview {0}', tr(t.name))}
            onClick={() => open(t)}
          >
            <img
              loading="lazy"
              src={'/toys/' + t.id + '-sm.webp'}
              alt=""
              width="76"
              height="76"
            />
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => open(passToys[0])}
        className="primary pass-buy"
      >
        {active ? <IconCheck /> : <IconLockOpen />}
        {active
          ? tr('All regular toys unlocked')
          : tr('Unlock all · {0}', usd(passCents))}
      </button>
    </div>
  );
}
export function PassDialog({
  initial,
  onAccess,
  play,
  close,
}: {
  initial: Toy;
  onAccess: (active: boolean) => void;
  play: (toy: Toy) => void;
  close: () => void;
}) {
  const [selected, select] = useState(initial);
  const [access, setAccess] = useState<Access>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [restore, setRestore] = useState(false);
  const [again, reload] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [id] = useState(() => crypto.randomUUID());
  const [params] = useState(
    () => new URLSearchParams(location.hash.split('?')[1])
  );
  const order = params.get('order');
  useEffect(() => {
    let live = true;
    let timer: number | undefined;
    async function check(attempt: number) {
      try {
        const result = await passRequest({
          action: 'status',
          order: order || undefined,
        });
        if (!live) return;
        if (order && !result.active) {
          if (attempt < 5)
            timer = window.setTimeout(() => void check(attempt + 1), 1800);
          else
            setError(
              tr(
                'Still confirming your payment. Check again or restore with your checkout email.'
              )
            );
          return;
        }
        setAccess(result);
        onAccess(result.active);
        if (order && result.active) {
          play(initial);
          setCelebrate(true);
        }
      } catch {
        if (live) setError(tr('Could not confirm access. Please try again.'));
      }
    }
    void check(0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [initial, onAccess, order, play, again]);
  async function submit(email?: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await passRequest(
        email
          ? { action: 'restore', email }
          : { action: 'checkout', id, locale: language(), toy: selected.id }
      );
      if (result.url) {
        location.assign(result.url);
        return;
      }
      if (!result.active) {
        setError(
          tr('No active pass found. Check the email you used at checkout.')
        );
        return;
      }
      onAccess(true);
      setAccess(result);
      setCelebrate(true);
      play(selected);
    } catch (e) {
      setError(
        email && e instanceof Error
          ? e.message
          : tr('Checkout unavailable. Please try again later.')
      );
    } finally {
      setBusy(false);
    }
  }
  const active = !!access?.active;
  const preview = previews[selected.id];
  return (
    <div
      data-testid="pass"
      className={'pass-card' + (celebrate ? ' celebrate' : '')}
    >
      <strong className="pass-tag">✦ {tr('Squishy Pass')} ✦</strong>
      <h2>
        {active
          ? tr('All regular toys unlocked')
          : restore
            ? tr('Restore purchase')
            : tr('Unlock {0} more toys', passToys.length)}
      </h2>
      {restore && !active ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit(String(new FormData(e.currentTarget).get('email')));
          }}
        >
          <label>
            {tr('Checkout email')}
            <input
              autoComplete="email"
              data-clarity-mask="true"
              required
              type="email"
              name="email"
              maxLength={254}
            />
          </label>
          <p>
            {tr(
              'Enter your payment email to restore play on this browser. No code needed. This does not sign you in or link an account.'
            )}
          </p>
          <button type="submit" className="primary pass-buy" disabled={busy}>
            {tr('Restore purchase')}
          </button>
          <button
            type="button"
            className="back"
            onClick={() => {
              setRestore(false);
              setError('');
            }}
          >
            {tr('Back')}
          </button>
        </form>
      ) : (
        <>
          <div
            className="pass-feature"
            style={{ background: selected.tile + '65' }}
          >
            <img
              src={'/toys/' + selected.id + '-sm.webp'}
              key={selected.id}
              alt=""
            />
            <div>
              <b>{tr(selected.name)}</b>
              {preview && <small>{tr(preview)}</small>}
            </div>
          </div>
          <div className="pass-grid">
            {passToys.map((t) => (
              <button
                type="button"
                title={tr(t.name)}
                aria-label={tr(t.name)}
                aria-pressed={selected.id === t.id}
                style={{ background: t.tile }}
                key={t.id}
                disabled={busy}
                onClick={() => select(t)}
              >
                <img src={'/toys/' + t.id + '-sm.webp'} alt="" />
              </button>
            ))}
          </div>
          <p>
            <strong>
              {tr('All future regular toys included. No subscription.')}
            </strong>
            <br />
            {tr('Rare toys, draw packs and gifts are separate.')}
          </p>
          {active ? (
            <>
              <button
                className="primary pass-buy"
                data-testid="pass-play"
                type="button"
                onClick={() => {
                  play(selected);
                  close();
                }}
              >
                {tr('Play')} · {tr(selected.name)}
              </button>
              {access?.claimable && (
                <p>
                  {tr(
                    'Save your pass on your dashboard to play on other devices.'
                  )}{' '}
                  <a
                    href={pageUrl(
                      access.member ? '/dashboard' : '/auth/register'
                    )}
                  >
                    {access.member ? tr('My account') : tr('Create account')}
                  </a>{' '}
                  {!access.member && (
                    <a href={pageUrl('/auth/login')}>{tr('Log in')}</a>
                  )}
                </p>
              )}
            </>
          ) : (
            <>
              {params.has('cancel') && <p>{tr('Checkout canceled.')}</p>}
              {access ? (
                <>
                  <button
                    type="button"
                    data-testid="pass-buy"
                    className="primary pass-buy"
                    disabled={busy}
                    onClick={() => void submit()}
                  >
                    <IconLock />
                    {tr('Unlock all · {0}', usd(passCents))}
                  </button>
                  <small>
                    {tr('One payment in USD via Stripe. No account required.')}
                  </small>
                </>
              ) : !error ? (
                <output>{tr('Checking access…')}</output>
              ) : (
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    setError('');
                    reload((v) => v + 1);
                  }}
                >
                  {tr('Try again')}
                </button>
              )}
              <button
                type="button"
                data-testid="pass-restore"
                className="pass-restore"
                disabled={busy}
                onClick={() => {
                  setError('');
                  setRestore(true);
                }}
              >
                {tr('Restore purchase')}
              </button>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function PassAccount() {
  const [state, update] = useState<Access>();
  const [error, fail] = useState(false);
  useEffect(() => {
    void passRequest({ action: 'status' })
      .then(update)
      .catch(() => fail(true));
  }, []);
  const claim = async () => {
    fail(false);
    try {
      const s = await passRequest({ action: 'claim' });
      if (!s.account) fail(true);
      update(s);
    } catch {
      fail(true);
    }
  };
  return (
    <div className="panel pass-account">
      <b>{tr('Squishy Pass')}</b>
      {state?.claimable ? (
        <button
          className="primary"
          data-testid="save-pass"
          type="button"
          onClick={() => void claim()}
        >
          {tr('Save pass to my account')}
        </button>
      ) : state?.active ? (
        <span>
          {state.account
            ? tr('All regular toys unlocked')
            : tr('Restored on this browser')}
        </span>
      ) : (
        <a href={pageUrl('/#pass')}>{tr('Unlock or restore')}</a>
      )}
      {error && <span role="alert">{tr('Please try again.')}</span>}
    </div>
  );
}
