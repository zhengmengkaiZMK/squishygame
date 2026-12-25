import { tr, languageTag, pageUrl } from '@/squishy/language';
import {
  IconCheck,
  IconLockAccess,
  IconGift,
  IconLock,
  IconRefresh,
} from '@tabler/icons-react';
import { ShareAdvent } from './share-advent';
import { useEffect, useState } from 'react';
import {
  cents,
  doors,
  toys,
  gifts,
  type Toy,
  isRare,
  priceOf,
  rareCents,
  usd,
} from './catalog';
import { ranked, rankOf } from './rarity';
type Access = { id: string; key?: string };
type Board = {
  name: string;
  owner: boolean;
  code?: string;
  starts: number;
  doors: number;
  today: number;
  gifts: { door: number; paid: number; opened: number }[];
  mode: 'demo' | 'stripe' | 'waffo' | 'off';
};
type Gift = { sender: string; note: string; toy: string };
async function api<T>(data: object): Promise<T> {
  const res = await fetch('/api/advent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const value = (await res.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!res.ok || !value)
    throw Error(
      (value?.error && tr(value.error)) ||
        tr('Could not reach the calendar. Try again.')
    );
  return value;
}
function current() {
  const params = new URLSearchParams(location.hash.slice(1));
  const id = params.get('advent') || localStorage.getItem('my-advent') || '';
  return {
    id,
    key:
      params.get('owner') || localStorage.getItem('owner-' + id) || undefined,
  };
}
const day = 86400000;
function date(t: number) {
  return new Date(t).toLocaleDateString(languageTag(), {
    month: 'short',
    day: 'numeric',
  });
}
function localDay(t: number) {
  const d = new Date(t);
  return new Date(t - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export default function Advent({ play }: { play: (toy: Toy) => void }) {
  const [access, setAccess] = useState<Access>(current);
  const [board, setBoard] = useState<Board>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [door, select] = useState(0);
  const [gift, reveal] = useState<Gift>();
  const [toy, choose] = useState<Toy>(toys[0]);
  const present = gifts.find((t) => t.id === gift?.toy);
  const [sent, send] = useState(
    Number(new URLSearchParams(location.hash.slice(1)).get('sent'))
  );
  const [copied, copy] = useState('');
  const [notice, notify] = useState(
    location.hash.includes('&cancel=')
      ? tr(
          'Checkout canceled. The door will reopen when the reservation expires in about 30 minutes.'
        )
      : ''
  );
  const url = location.origin + pageUrl('/#advent=') + access.id;
  function remember({ id, key }: Access) {
    if (!key) return;
    localStorage.setItem('owner-' + id, key);
    localStorage.setItem('my-advent', id);
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Please try again.'));
    } finally {
      setBusy(false);
    }
  }
  async function read() {
    const value = await api<Board>({ ...access, action: 'read' });
    setBoard(value);
    if (value.owner) remember(access);
  }
  useEffect(() => {
    if (!access.id) return;
    void run(read);
    const refresh = () => {
      if (document.visibilityState === 'visible') void read().catch(() => {});
    };
    const interval = setInterval(refresh, sent ? 3000 : 15000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [access, sent]);
  function back() {
    select(0);
    reveal(undefined);
    send(0);
    setError('');
    notify('');
    copy('');
  }
  function pick(n: number) {
    if (!board) return;
    const item = board.gifts.find((g) => g.door === n);
    notify('');
    setError('');
    if (item && !item.paid) {
      notify(tr('Someone is checking out for door {0}.', n));
      return;
    }
    if (!board.owner) {
      if (item) {
        notify(tr('Door {0} already has a gift. Pick an empty door.', n));
        return;
      }
      select(n);
      return;
    }
    if (!item) {
      notify(tr('Door {0} is empty. Share your link to invite friends.', n));
      return;
    }
    if (n > board.today) {
      notify(
        tr('Door {0} unlocks on {1}.', n, date(board.starts + (n - 1) * day))
      );
      return;
    }
    void run(async () => {
      const present = await api<Gift>({ ...access, action: 'open', door: n });
      select(n);
      reveal(present);
      await read();
    });
  }
  function copyPrivateLink() {
    const link = url + '&owner=' + access.key;
    void run(async () => {
      try {
        await navigator.clipboard.writeText(link);
        copy('owner');
      } catch {
        window.prompt(tr('Copy this link'), link);
      }
    });
  }
  const pending = !board?.gifts.find((g) => g.door === sent)?.paid;
  const filled = board?.gifts.filter((g) => g.paid).map((g) => g.door) ?? [];
  return (
    <div className="advent">
      {!access.id ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            void run(async () => {
              const a = await api<Access>({
                action: 'create',
                name: data.get('name'),
                starts: new Date(data.get('date') + 'T00:00:00').getTime(),
              });
              remember(a);
              setAccess(a);
            });
          }}
        >
          <IconGift size={60} color="#ff689f" />
          <h2>{tr('Create an Advent')}</h2>
          <p>
            {tr(
              'Share a {0}-day calendar with friends. They can buy you digital squishies and leave notes. One door unlocks each day.',
              doors
            )}
          </p>
          <label>
            {tr('Your name')}
            <input
              name="name"
              maxLength={32}
              required
              pattern=".*\S.*"
              placeholder={tr('Your nickname')}
            />
          </label>
          <label>
            {tr('First day')}
            <input
              name="date"
              type="date"
              min={localDay(Date.now())}
              max={localDay(Date.now() + 365 * day)}
              required
              defaultValue={localDay(Date.now())}
            />
          </label>
          <button disabled={busy} className="primary" type="submit">
            {tr('Create my calendar')}
          </button>
          <a href={pageUrl('/code')} className="enter-code">
            {tr('Enter a code')}
          </a>
        </form>
      ) : !board ? (
        <button type="button" onClick={() => run(read)} disabled={busy}>
          {busy ? tr('Opening…') : tr('Retry')}
        </button>
      ) : sent ? (
        <div>
          <IconGift size={72} color="#ff6592" />
          <h2>{pending ? tr('Confirming payment…') : tr('Gift delivered!')}</h2>
          <p>
            {pending
              ? tr(
                  'Waiting for checkout confirmation. Check back here in a moment.'
                )
              : tr(
                  'Your surprise is behind door {0} for {1}.',
                  sent,
                  board.name
                )}
          </p>
          <button type="button" className="primary" onClick={back}>
            {tr('View calendar')}
          </button>
        </div>
      ) : gift && present ? (
        <div>
          <h2>
            {tr('From')} {gift.sender}
          </h2>
          <img
            className="reveal"
            alt={tr(present.name)}
            src={'/toys/' + gift.toy + '.webp'}
          />
          {isRare(present) && (
            <p className="rare-label">
              ✦ #{rankOf(present)} · {tr(present.tier)} · {tr(present.name)} ✦
            </p>
          )}
          {gift.note && <p className="note">{gift.note}</p>}
          <button
            type="button"
            className="primary"
            data-testid="play-gift"
            onClick={() => play(present)}
          >
            {tr('Squish my gift')}
          </button>
          <button type="button" className="back" onClick={back}>
            {tr('Back to calendar')}
          </button>
        </div>
      ) : door ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            void run(async () => {
              const res = await api<{ url: string | null }>({
                ...access,
                action: 'send',
                name: data.get('name'),
                note: data.get('note'),
                toy: toy.id,
                door,
              });
              if (res.url) {
                location.assign(res.url);
                return;
              }
              send(door);
              await read();
            });
          }}
        >
          <h2>{tr('Door {0} for {1}', door, board.name)}</h2>
          <p>
            {tr('Classic gifts ·')} {usd(cents)} {tr('each')}
          </p>
          <div className="choices">
            {toys.map((t) => (
              <button
                type="button"
                key={t.id}
                className="tile"
                aria-label={tr(t.name)}
                style={{ background: t.tile }}
                aria-pressed={toy === t}
                onClick={() => choose(t)}
              >
                <img alt="" src={'/toys/' + t.id + '-sm.webp'} />
              </button>
            ))}
          </div>
          <div className="rare-gifts">
            <div className="rare-label">
              {tr('✦ Rare gifts ·')} {usd(rareCents)} {tr('each ✦')}
            </div>
            <div className="rare-options">
              {ranked.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={tr(t.name)}
                  aria-pressed={toy === t}
                  onClick={() => choose(t)}
                >
                  <img src={'/toys/' + t.id + '-sm.webp'} alt="" />
                  {tr(t.name)}
                  <small>
                    #{rankOf(t)} · {tr(t.tier)}
                  </small>
                </button>
              ))}
            </div>
            {isRare(toy) && (
              <p className="gift-info">
                {tr(toy.blurb)} {tr('Your friend gets this exact toy.')}
              </p>
            )}
          </div>
          <label>
            {tr('From')}
            <input
              name="name"
              required
              pattern=".*\S.*"
              maxLength={32}
              placeholder={tr('Your name')}
            />
          </label>
          <label>
            {tr('Private note')}
            <textarea
              name="note"
              maxLength={200}
              rows={2}
              placeholder={tr('A little something for you…')}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || board.mode === 'off'}
          >
            {board.mode === 'demo'
              ? tr('Send demo gift ·') + ' ' + usd(priceOf(toy))
              : board.mode === 'off'
                ? tr('Checkout unavailable')
                : tr('Buy') + ' ' + tr(toy.name) + ' · ' + usd(priceOf(toy))}
          </button>
          {board.mode === 'demo' && (
            <small>{tr('Local demo · No payment will be taken.')}</small>
          )}
          <button type="button" className="back" onClick={back}>
            {tr('Back to calendar')}
          </button>
        </form>
      ) : (
        <div className={board.owner ? 'owner-board' : 'guest-board'}>
          <section className="calendar-board">
            <h2>{tr('{0}’s Advent', board.name)}</h2>
            <p>
              {board.owner
                ? tr('Tap a gift to unwrap it on or after its day.')
                : tr('Pick an empty door to send a digital squishy.')}
            </p>
            {!board.owner && (
              <div className="rare-label">
                {tr('Classic')} {usd(cents)} {tr('· Rare')} {usd(rareCents)}
              </div>
            )}
            <div className="dates">
              {date(board.starts)} –{' '}
              {date(board.starts + (board.doors - 1) * day)}{' '}
              <button
                type="button"
                aria-label={tr('Refresh calendar')}
                onClick={() => run(read)}
              >
                <IconRefresh size={19} />
              </button>
            </div>
            {board.owner && (
              <div className="fill-progress">
                <progress
                  max={board.doors}
                  value={filled.length}
                  aria-label={tr('Doors filled')}
                />
                <span>
                  {filled.length} / {board.doors} {tr('filled')}
                </span>
              </div>
            )}
            <div className="doors" data-days={board.doors}>
              {Array.from({ length: board.doors }, (_, i) => {
                const n = i + 1,
                  g = board.gifts.find((t) => t.door === n);
                return (
                  <button
                    type="button"
                    key={n}
                    disabled={busy}
                    data-door={n}
                    data-filled={!!g?.paid}
                    aria-label={
                      tr('Door {0}', n) + (g?.paid ? ' ' + tr('gift') : '')
                    }
                    onClick={() => pick(n)}
                  >
                    {n}
                    {g &&
                      (g.opened ? (
                        <IconCheck />
                      ) : g.paid ? (
                        <IconGift />
                      ) : (
                        <IconLock />
                      ))}
                  </button>
                );
              })}
            </div>
            {notice && <output>{notice}</output>}
            {board.owner && (
              <a className="enter-code" href={pageUrl('/code')}>
                {tr('Enter a code')}
              </a>
            )}
          </section>
          {board.owner && board.code && (
            <ShareAdvent
              id={access.id}
              name={board.name}
              code={board.code}
              doors={board.doors}
              filled={filled}
            />
          )}
          {board.owner && (
            <div className="owner-access">
              <IconLockAccess />
              <div>
                <strong>{tr('Private owner link')}</strong>
                <small>
                  {tr(
                    'Keep this for other devices. Anyone with it can read your notes.'
                  )}
                </small>
              </div>
              <button
                type="button"
                className="private"
                onClick={copyPrivateLink}
              >
                {copied === 'owner'
                  ? tr('Private link copied')
                  : tr('Copy private owner link')}
              </button>
            </div>
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
