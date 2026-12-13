import { tr } from '@/squishy/language';
import { useEffect, useRef, useState } from 'react';
import { IconRefresh, IconSparkles, IconStarFilled } from '@tabler/icons-react';
import { rares, type RareToy } from './catalog';
import { themes, ranked, rankOf, odds } from './rarity';
import type { Round } from './draw-stage';
import type { SquishSound } from './sound';
import { drawRequest, type Wallet, type Outcome } from './draw';
import { Join, Packs } from './draw-packs';

type Props = {
  onGuide: () => void;
  sound: SquishSound;
  unlock: (toy: RareToy) => void;
  play: (toy: RareToy) => void;
};

export default function Mystery(props: Props) {
  const [wallet, setWallet] = useState<Wallet>();
  const [key, restart] = useState(0);
  const [retry, recheck] = useState(0);
  const [problem, report] = useState('');
  const [notice, tell] = useState('');
  const [returnParams] = useState(
    () => new URLSearchParams(location.hash.split('?')[1])
  );
  useEffect(() => {
    let active = true,
      timer: number | undefined,
      tries = 0;
    const order = returnParams.get('order') || undefined;
    async function load() {
      try {
        const state = await drawRequest<Wallet>({ action: 'status', order });
        if (!active) return;
        if (order && state.order === 'pending') {
          if (tries++ < 12) {
            timer = window.setTimeout(load, 2000);
            return;
          }
          report(
            tr(
              'Your payment is still being confirmed. Check again before purchasing another pack.'
            )
          );
          return;
        }
        if (order && state.order !== 'paid')
          tell(
            tr(
              'This payment could not be confirmed. Check your account before buying again.'
            )
          );
        else if (returnParams.has('cancel'))
          tell(tr('Checkout canceled. No draws were added.'));
        else if (order) tell(tr('Payment confirmed. Your draws are ready!'));
        for (const t of rares)
          if (state.collection.includes(t.id)) props.unlock(t);
        setWallet(state);
      } catch {
        if (active) report(tr('Unable to check your draws. Please try again.'));
      }
    }
    void load();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [returnParams, retry, props.unlock]);
  if (!wallet)
    return (
      <div className="draw-loading" aria-live="polite">
        <img src="/toys/chest-1-sm.webp" alt="" />
        <p>
          {problem ||
            (returnParams.has('order')
              ? tr('Confirming payment…')
              : tr('Checking your draws…'))}
        </p>
        {problem && (
          <button
            className="primary"
            type="button"
            onClick={() => {
              report('');
              recheck(retry + 1);
            }}
          >
            {tr('Check again')}
          </button>
        )}
      </div>
    );
  if (!wallet.free && !wallet.credits)
    return <Packs onGuide={props.onGuide} wallet={wallet} notice={notice} />;
  return (
    <Game
      key={key}
      {...props}
      initial={wallet}
      notice={notice}
      next={(state) => {
        tell('');
        setWallet({ ...state, unclaimed: null });
        restart(key + 1);
      }}
    />
  );
}

const slots = ['Left', 'Middle', 'Right'];
function nextTheme() {
  let previous: string | null = null;
  try {
    previous = sessionStorage.getItem('previous-wrap');
  } catch {}
  const options = themes.filter((t) => t.wrap !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

function Game({
  sound,
  unlock,
  play,
  initial,
  next,
  notice,
}: Props & { initial: Wallet; next: (w: Wallet) => void; notice: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, ready] = useState(false);
  const [theme] = useState(nextTheme);
  const { wrap } = theme;
  useEffect(() => {
    try {
      sessionStorage.setItem('previous-wrap', wrap);
    } catch {}
  }, [wrap]);
  const [round] = useState<Round>(() => ({
    wrap,
    prize: null,
    start: performance.now(),
    pick: -1,
    pickedAt: 0,
    hover: -1,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  }));
  const [id] = useState(() => crypto.randomUUID());
  const [wallet, setWallet] = useState(initial);
  const [phase, setPhase] = useState<
    'choose' | 'waiting' | 'opening' | 'win' | 'miss' | 'error'
  >('choose');
  const [problem, report] = useState('');
  const selected = useRef(-1);
  const active = useRef(true);
  const timers = useRef<number[]>([]);
  const done = phase === 'win' || phase === 'miss';
  const running = phase === 'opening' || phase === 'waiting';
  const win = phase === 'win' ? round.prize : null;
  const left = wallet.credits + Number(wallet.free);
  useEffect(() => {
    active.current = true;
    let mounted = true;
    let dispose: (() => void) | undefined;
    import('./draw-stage')
      .then(({ drawStage }) => {
        if (mounted) {
          dispose = drawStage(canvas.current!, round);
          ready(true);
        }
      })
      .catch(() => {
        /* Flat packages remain usable without WebGL. */
      });
    return () => {
      mounted = false;
      active.current = false;
      dispose?.();
      for (const id of timers.current) window.clearTimeout(id);
    };
  }, [round]);
  async function pick(i: number) {
    if (selected.current !== -1 && phase !== 'error') return;
    selected.current = i;
    setPhase('waiting');
    sound.reward('start');
    try {
      const result = await drawRequest<{
        outcome: Outcome | null;
        wallet: Wallet;
      }>({ action: 'pick', id, box: i, wrap, free: initial.free });
      if (!active.current) return;
      const { outcome, wallet: updated } = result;
      if (!outcome) {
        next(updated);
        return;
      }
      setWallet(updated);
      const prize = rares.find((t) => t.id === outcome.prize) ?? null;
      round.prize = prize;
      round.pick = outcome.box;
      round.pickedAt = performance.now();
      setPhase('opening');
      sound.reward('shake');
      timers.current.push(
        window.setTimeout(
          () => sound.reward(prize ? 'win' : 'miss'),
          round.reduced ? 30 : 821
        )
      );
      timers.current.push(
        window.setTimeout(
          () => {
            if (prize && updated.member) unlock(prize);
            setPhase(prize ? 'win' : 'miss');
          },
          round.reduced ? 125 : 1490
        )
      );
    } catch (e) {
      if (active.current) {
        report(e instanceof Error ? e.message : tr('Please try again.'));
        setPhase('error');
      }
    }
  }
  return (
    <div className="mystery" data-phase={phase} data-testid="rare-game">
      <div className="specks" aria-hidden="true">
        {Array.from({ length: 25 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 61) % 97) + '%',
              top: ((i * 37) % 86) + '%',
              animationDelay: -i * 0.32 + 's',
            }}
          >
            ✦
          </i>
        ))}
      </div>
      <div className="game-caption" aria-live="polite">
        <div className="game-tag">
          <IconStarFilled size={15} />
          {win
            ? '#' + rankOf(win) + ' · ' + tr(win.tier) + ' · ' + odds(win)
            : phase === 'miss'
              ? tr('EMPTY BOX')
              : tr('RARE DRAW')}
          <IconStarFilled size={15} />
        </div>
        <h2>
          {win
            ? tr(win.name)
            : phase === 'miss'
              ? tr('So close!')
              : running
                ? tr('Here we go…')
                : tr('Pick a mystery box!')}
        </h2>
        <p>
          {win
            ? wallet.member
              ? tr('Saved to your collection.')
              : tr('Sign up or log in to save your rare squishy.')
            : phase === 'miss'
              ? tr('Your box was empty.')
              : running
                ? tr('What’s inside?')
                : notice ||
                  tr('One rare toy, two empty boxes. Odds per pick below.')}
        </p>
      </div>
      <div className="cabinet">
        {win && <div className="shine" style={{ left: '50%' }} />}
        <div className="pedestals">
          {slots.map((n) => (
            <span key={n} />
          ))}
        </div>
        <canvas ref={canvas} />
        {!live && (
          <div className="box-backup">
            {slots.map((n, i) => (
              <img
                key={n}
                alt=""
                src={
                  '/toys/' +
                  (done && round.pick === i
                    ? 'open-' + (wrap === 'chest' ? 1 : wrap)
                    : wrap === 'chest'
                      ? 'chest-1-sm'
                      : wrap) +
                  '.webp'
                }
                data-selected={i === round.pick}
                style={{
                  order: done
                    ? i === round.pick
                      ? 1
                      : i === (round.pick === 0 ? 1 : 0)
                        ? 0
                        : 2
                    : i,
                }}
              />
            ))}
            {win && (
              <img
                className="flat-prize"
                alt=""
                src={'/toys/' + win.id + '.webp'}
              />
            )}
          </div>
        )}
        <div className="hotspots">
          {slots.map((n, i) => (
            <button
              type="button"
              key={n}
              aria-label={
                tr(n) + ' ' + tr('mystery box ·') + ' ' + tr(theme.label)
              }
              disabled={phase !== 'choose'}
              data-box={i}
              data-wrap={wrap}
              onPointerEnter={() => {
                round.hover = i;
              }}
              onPointerLeave={() => {
                round.hover = -1;
              }}
              onFocus={() => {
                round.hover = i;
              }}
              onBlur={() => {
                round.hover = -1;
              }}
              onClick={() => pick(i)}
            />
          ))}
        </div>
      </div>
      <div className="game-foot">
        {phase === 'error' ? (
          <>
            <span role="alert">{problem}</span>
            <button
              type="button"
              className="primary"
              onClick={() => pick(selected.current)}
            >
              {tr('Retry this box')}
            </button>
          </>
        ) : !done ? (
          <>
            {!running && (
              <div className="prize-list">
                {ranked
                  .filter((t) => t.wrap === wrap)
                  .map((t) => (
                    <span key={t.id}>
                      <img src={'/toys/' + t.id + '-sm.webp'} alt="" />
                      <span className="pick-rate">
                        {tr(t.name)}
                        <b>{odds(t)}</b>
                      </span>
                    </span>
                  ))}
              </div>
            )}
            <span>
              {running
                ? tr('Opening one box…')
                : (initial.free
                    ? tr('1 free draw')
                    : initial.credits +
                      (initial.credits === 1
                        ? ' ' + tr('draw left')
                        : ' ' + tr('draws left'))) +
                  ' ' +
                  tr('· 1 in 3 chance')}
            </span>
          </>
        ) : (
          <>
            {win &&
              (wallet.member ? (
                <button
                  type="button"
                  className="primary"
                  onClick={() => play(win)}
                >
                  <IconSparkles />
                  {tr('Squish it!')}
                </button>
              ) : (
                <Join />
              ))}
            <button
              type="button"
              className={win ? 'again' : 'primary'}
              onClick={() => {
                if (left) sound.reward('start');
                next(wallet);
              }}
            >
              {left ? (
                <>
                  <IconRefresh size={19} />
                  {tr('Draw again · {0} left', left)}
                </>
              ) : (
                tr('No draws left · View packs')
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
