import { tr, pageUrl } from '@/squishy/language';
import {
  IconChevronLeft,
  IconChevronRight,
  IconRotate360,
  IconReload,
  IconCheck,
  IconQuestionMark,
  IconVolume,
  IconVolumeOff,
  IconX,
  IconArrowsShuffle,
  IconPlus,
  IconLockFilled,
  IconLockOpen,
} from '@tabler/icons-react';
import {
  useCallback,
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
} from 'react';
import { PassDialog, PassPanel, passRequest } from './pass';
import {
  toys,
  freeToys,
  passToys,
  passCents,
  usd,
  needsPass,
  rares,
  isRare,
  type Toy,
  type RareToy,
} from './catalog';
import { drawRequest, type Wallet } from './draw';
import { RareGuide } from './rare-guide';
import { PlayGuide } from './play-guide';
import { Header, SiteFooter } from './frame';
import { SlowPlay } from './slow-play';
import { ToyView } from './view';
import { Play } from './play';
import { SquishSound } from './sound';
import { info, passSummary } from './seo';
const Advent = lazy(() => import('./advent'));

const Mystery = lazy(() => import('./mystery'));

function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox="0 0 1400 850" preserveAspectRatio="none" className="loops">
        <path d="M-90 350Q130 470 188 252T420 -90M1057 -80Q923 208 1182 195T1500 396M-95 642Q242 464 306 735T671 925M1014 930Q1016 580 1510 577" />
      </svg>
      <div className="cloud left" />
      <div className="cloud right" />
      {[
        [10, 24, 28],
        [22, 56, 38],
        [34, 28, 23],
        [78, 21, 28],
        [87, 61, 25],
        [14, 74, 19],
        [65, 68, 19],
        [93, 20, 15],
        [30, 67, 15],
        [80, 77, 32],
      ].map(([x, y, w]) => (
        <svg
          key={x}
          className="spark"
          style={{ left: x + '%', top: y + '%', width: w }}
          viewBox="0 0 40 48"
        >
          <path
            fill="white"
            d="M18 3Q20 -3 22 3C24 16 25 19 38 22Q42 24 38 26C25 29 24 32 22 45Q20 51 18 45C16 32 15 29 2 26Q-2 24 2 22C15 19 16 16 18 3"
          />
        </svg>
      ))}
      <svg className="star" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="gold" x2=".25" y2="1">
            <stop stopColor="#fffa94" />
            <stop offset=".54" stopColor="#ffdf27" />
            <stop offset="1" stopColor="#ffae13" />
          </linearGradient>
        </defs>
        <path
          fill="url(#gold)"
          d="M39 14Q50 -7 61 14L71 31 89 35Q109 40 93 56L80 69 81 85Q82 105 62 95L50 88 34 96Q14 104 18 81L20 66 7 53Q-7 36 14 33L30 30Z"
        />
        <path
          d="M42 26Q48 11 52 16M15 43L25 41"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke="#fffbd1"
        />
      </svg>
      <svg className="heart" viewBox="0 0 100 94">
        <defs>
          <linearGradient id="candy" x2=".3" y2="1">
            <stop stopColor="#ffbadc" />
            <stop offset=".6" stopColor="#ff77ae" />
            <stop offset="1" stopColor="#fc4295" />
          </linearGradient>
        </defs>
        <path
          fill="url(#candy)"
          d="M50 19C12 -23 -27 30 23 72Q50 98 66 80C136 19 77 -18 50 19"
        />
        <path
          d="M16 32Q16 23 26 20"
          stroke="#ffeaf5"
          fill="none"
          strokeLinecap="round"
          strokeWidth="7"
        />
      </svg>
    </div>
  );
}
export function Playground({ special }: { special: boolean }) {
  const [toy, setToy] = useState<Toy>(toys[0]);
  const [owned, setOwned] = useState<RareToy[]>([]);
  const trayToys: Toy[] = [...toys, ...owned];
  const index = trayToys.indexOf(toy);
  const [sound] = useState(() => new SquishSound());
  const [slow, setSlow] = useState(true);
  function changeMode(value: boolean) {
    setSlow(value);
    const mode = value ? 'slow' : 'classic';
    localStorage.setItem('squish-mode', mode);
    const url = new URL(location.href);
    if (url.searchParams.has('mode')) {
      url.searchParams.set('mode', mode);
      history.replaceState(history.state, '', url);
    }
  }
  const [mute, toggle] = useState(false);
  const [modal, show] = useState<'advent' | 'help' | 'rare' | 'pass' | null>(
    null
  );
  const [access, setAccess] = useState(false);
  const [selected, setSelected] = useState<Toy>(passToys[0]);
  const [gifted, setGifted] = useState<string[]>([]);
  const locked = (t: Toy) => !access && needsPass(t) && !gifted.includes(t.id);
  function openPass(t: Toy) {
    setSelected(t);
    show('pass');
  }
  const playPass = useCallback(
    (t: Toy) => {
      setToy(t);
      window.scrollTo(0, 0);
      sound.reward('win');
    },
    [sound]
  );
  useEffect(() => {
    let live = true;
    const refresh = () => {
      void passRequest({ action: 'status' })
        .then((s) => {
          if (live) setAccess(s.active);
        })
        .catch(() => {});
    };
    if (!location.hash.startsWith('#pass')) refresh();
    window.addEventListener('pageshow', refresh);
    return () => {
      live = false;
      window.removeEventListener('pageshow', refresh);
    };
  }, []);
  const [view] = useState(() => new ToyView());
  const [dual, setDual] = useState(false);
  const [rotate, setRotate] = useState(false);
  const [support, setSupport] = useState(true);
  useEffect(() => {
    view.onSupport = setSupport;
    view.dual = dual && support;
    view.rotate = rotate && support;
    view.redraw?.();
  }, [dual, rotate, support, view]);
  function openDraw() {
    sound.reward('start');
    show('rare');
  }

  const dialog = useRef<HTMLDialogElement>(null);

  const rememberDraw = useCallback((t: RareToy) => {
    setOwned((prev) => (prev.includes(t) ? prev : [...prev, t]));
  }, []);
  const loadCollection = useCallback(() => {
    if (location.hash.startsWith('#draw')) return;
    void drawRequest<Wallet>({ action: 'status' })
      .then((state) => {
        for (const toy of rares) {
          if (!state.collection.includes(toy.id)) continue;
          rememberDraw(toy);
          if (location.hash === '#toy=' + toy.id) {
            setToy(toy);
            history.replaceState(null, '', location.pathname);
          }
        }
      })
      .catch(() => {});
  }, [rememberDraw]);
  const ToyName = special ? 'h1' : 'div';
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('mode');
    const mode =
      requested === 'classic' || requested === 'slow'
        ? requested
        : localStorage.getItem('squish-mode');
    setSlow(mode !== 'classic');
    const check = () => {
      if (location.hash.startsWith('#advent=')) show('advent');
      if (location.hash.startsWith('#draw')) show('rare');
      if (location.hash.startsWith('#pass')) {
        const params = new URLSearchParams(location.hash.split('?')[1]);
        openPass(
          passToys.find((t) => t.id === params.get('toy')) ?? passToys[0]
        );
      }
    };
    check();
    setOwned(rares.filter((t) => localStorage.getItem('rare-' + t.id) === '1'));

    const m = localStorage.getItem('quiet') === 'true';
    toggle(m);
    sound.mute(m);
    window.addEventListener('hashchange', check);
    return () => {
      sound.dispose();
      window.removeEventListener('hashchange', check);
    };
  }, [sound]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  function close() {
    show(null);

    if (
      location.hash.startsWith('#pass') ||
      location.hash.startsWith('#advent=') ||
      location.hash.startsWith('#draw')
    )
      history.replaceState(null, '', location.pathname);
  }
  function choose(n: number) {
    const t = trayToys[(n + trayToys.length) % trayToys.length];
    if (locked(t)) openPass(t);
    else setToy(t);
  }
  function unlockGift(t: RareToy) {
    rememberDraw(t);
    try {
      localStorage.setItem('rare-' + t.id, '1');
    } catch {
      /* Play for this visit if storage is full. */
    }
  }
  function playReward(t: Toy) {
    if (isRare(t)) unlockGift(t);
    else setGifted((prev) => [...prev, t.id]);
    setToy(t);
    close();
    window.scrollTo(0, 0);
  }
  function tile(t: Toy) {
    return (
      <button
        type="button"
        key={t.id}
        className="tile"
        data-rare={isRare(t)}
        data-locked={locked(t)}
        data-testid={'select-' + t.id}
        aria-description={locked(t) ? tr('Squishy Pass') : undefined}
        aria-label={tr(t.name)}
        title={tr(t.name)}
        aria-pressed={toy === t}
        style={{ background: t.tile }}
        onClick={() => choose(trayToys.indexOf(t))}
      >
        <img src={'/toys/' + t.id + '-sm.webp'} alt="" />
        {locked(t) && (
          <span className="pass-lock" aria-hidden="true">
            <IconLockFilled />
          </span>
        )}
      </button>
    );
  }
  return (
    <main>
      <section className="room" aria-label={tr('Squishy playground')}>
        <Sky />
        <Header
          onMember={loadCollection}
          active="play"
          onHelp={() => show('help')}
        >
          <button
            type="button"
            className="circle"
            aria-label={tr('How to play')}
            onClick={() => show('help')}
          >
            <IconQuestionMark />
          </button>
          <button
            type="button"
            className="circle"
            aria-label={tr('Sound')}
            aria-pressed={!mute}
            onClick={() => {
              sound.mute(!mute);
              toggle(!mute);
              localStorage.setItem('quiet', String(!mute));
            }}
          >
            {mute ? <IconVolumeOff /> : <IconVolume />}
          </button>
        </Header>
        <div className="stage">
          <ToyName
            className="toy-name"
            data-rare={isRare(toy)}
            aria-live="polite"
          >
            <i />
            {special && toy.id === 'dumpling'
              ? tr('Dumpling Squishy')
              : tr('{0} Squishy', tr(toy.name))}
            <i />
          </ToyName>
          <div className="hero-actions">
            <button
              type="button"
              className="advent-cta"
              data-testid="advent"
              aria-haspopup="dialog"
              onClick={() => show('advent')}
            >
              <img src="/toys/christmas.webp" alt="" /> {tr('My Advent')}
            </button>
            <button
              className="rare-draw"
              aria-label={tr('Rare draw')}
              type="button"
              aria-haspopup="dialog"
              onClick={openDraw}
            >
              <img src="/toys/chest-1-sm.webp" alt="" /> {tr('Rare draw')}
            </button>
            {!special && (
              <a
                className="studio-cta"
                data-testid="studio-hero"
                href={pageUrl('/create')}
              >
                <img src="/toys/paw-sm.webp" alt="" />
                {tr('Create')}
              </a>
            )}
          </div>
          <div
            className="arena"
            data-dual={dual && support}
            data-rotate={rotate && support}
          >
            <button
              type="button"
              aria-label={tr('Previous toy')}
              className="circle prev"
              onClick={() => choose(index - 1)}
            >
              <IconChevronLeft />
            </button>
            {slow ? (
              <SlowPlay key={toy.id} toy={toy} sound={sound} view={view} />
            ) : (
              <Play key={toy.id} toy={toy} sound={sound} view={view} />
            )}
            <div className="hint">
              {support && rotate
                ? tr('Drag to turn!')
                : slow
                  ? tr('Press & knead!')
                  : tr('Hold to squish!')}
              <svg
                viewBox="0 0 136 90"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M108 4C122 51 45 53 67 23C83 2 115 73 8 75M25 59L5 75 29 86" />
              </svg>
            </div>
            <button
              type="button"
              aria-label={tr('Next toy')}
              className="circle next"
              onClick={() => choose(index + 1)}
            >
              <IconChevronRight />
            </button>
          </div>
          <div className="play-tools">
            {rotate && support ? (
              <>
                <button
                  type="button"
                  className="tool-pill"
                  onClick={() => view.reset()}
                >
                  <IconReload />
                  {tr('Reset view')}
                </button>
                <button
                  type="button"
                  className="tool-pill done"
                  onClick={() => setRotate(false)}
                >
                  <IconCheck />
                  {tr('Done')}
                </button>
              </>
            ) : (
              <>
                <fieldset className="play-modes" aria-label={tr('Squish mode')}>
                  <button
                    type="button"
                    aria-pressed={!slow}
                    onClick={() => changeMode(false)}
                  >
                    {tr('Classic')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={slow}
                    onClick={() => changeMode(true)}
                  >
                    {tr('Slow press')}
                  </button>
                </fieldset>
                {support && (
                  <>
                    <fieldset
                      className="play-modes grip-options"
                      aria-label={tr('Grip')}
                    >
                      <button
                        type="button"
                        aria-label={tr('One hand')}
                        aria-pressed={!dual}
                        onClick={() => setDual(false)}
                      >
                        {tr('One hand')}
                      </button>
                      <button
                        type="button"
                        aria-label={tr('Two hands')}
                        aria-pressed={dual}
                        onClick={() => setDual(true)}
                      >
                        {tr('Two hands')}
                      </button>
                    </fieldset>
                    <button
                      type="button"
                      className="tool-pill rotate-toggle"
                      title={tr('Rotate 360°')}
                      aria-label={tr('Rotate 360°')}
                      onClick={() => setRotate(true)}
                    >
                      <IconRotate360 />
                      <span>360°</span>
                    </button>
                  </>
                )}
              </>
            )}
          </div>
          <div className="dock">
            <div className="tray starters">
              {freeToys.map(tile)}
              <button
                type="button"
                className="shuffle"
                aria-label={tr('Random toy')}
                onClick={() => {
                  const choices = trayToys.filter(
                    (t) => !locked(t) && t !== toy
                  );
                  setToy(choices[Math.floor(Math.random() * choices.length)]);
                }}
              >
                <IconArrowsShuffle />
              </button>
            </div>
            <div className="tray collection">{passToys.map(tile)}</div>
            <button
              className="pass-grid-toggle"
              type="button"
              aria-label={tr('Squishy Pass')}
              title={
                access
                  ? tr('All regular toys unlocked')
                  : tr('Unlock all · {0}', usd(passCents))
              }
              aria-haspopup="dialog"
              onClick={() => openPass(passToys[0])}
            >
              {access ? <IconCheck /> : <IconLockOpen />}
              <span>{access ? tr('Squishy Pass') : usd(passCents)}</span>
            </button>
            {owned.length > 0 && (
              <div className="tray collected">{owned.map(tile)}</div>
            )}
          </div>
        </div>
      </section>
      {!special && (
        <section className="game-intro">
          <h1>{tr('Squishy Game')}</h1>
          <p className="intro-answer">
            {tr(
              'Squishy Game is a free 3D squishy game you play in your browser. Press, stretch and pop dumpling, strawberry and kitty squishies with sound.'
            )}
          </p>
          <ul className="intro-facts">
            <li>
              <b>{tr('Where to play')}</b>
              {tr('Any phone or computer browser. No download needed.')}
            </li>
            <li>
              <b>{tr('How much')}</b>
              {tr(
                'Three toys are free. A one-time {0} pass unlocks {1} more toys. No sign-up needed to start.',
                usd(passCents),
                passToys.length
              )}
            </li>
            <li>
              <b>{tr('Who it’s for')}</b>
              {tr('Three ways to squeeze: Classic, Slow press and Two hands.')}
            </li>
          </ul>
          <PassPanel active={access} open={openPass} />
        </section>
      )}
      {!special && (
        <section className="about-note" id="about">
          <h2>{tr('What SquishyGame is — and isn’t')}</h2>
          <p>
            {tr(
              'SquishyGame is an online platform for playing with squishies and making your own squishies online. It is not a store for buying squishies: nothing here is physical, no orders are shipped, and every toy lives on your screen.'
            )}
          </p>
        </section>
      )}
      {!special && (
        <a href={pageUrl('/create')} className="studio-banner">
          <span>
            <img loading="lazy" src="/shop/ragdoll.webp" alt="" /> ✦{' '}
            <img loading="lazy" src="/toys/cat.webp" alt="" />
          </span>
          <div>
            <h2>{tr('Try the squishy maker')}</h2>
            <p>
              {tr('Turn a photo into a 3D squishy to play with and share.')}
            </p>
          </div>
          <strong>{tr('Open the squishy maker')} →</strong>
        </a>
      )}
      {!special && (
        <RareGuide
          owned={owned}
          play={(t) => {
            setToy(t);
            window.scrollTo(0, 0);
          }}
          advent={() => show('advent')}
          draw={openDraw}
        />
      )}
      {!special && <PlayGuide draw={openDraw} />}
      <section id="questions">
        <h2>{special ? tr('Dumpling Squishy') : tr('Playing with Squishy')}</h2>
        {info(special).faq.map(([q, a, guide, label]) => (
          <details key={q}>
            <summary>
              {q}
              <IconPlus />
            </summary>
            <p>{a}</p>
            {guide && <a href={pageUrl(guide)}>{label} →</a>}
          </details>
        ))}
        <a href={pageUrl(special ? '/' : '/dumpling-squishy')}>
          {special
            ? tr('All squishy toys')
            : tr('Play with the dumpling squishy')}{' '}
          →
        </a>
      </section>
      <SiteFooter />
      <dialog
        ref={dialog}
        onCancel={close}
        className={
          modal === 'rare'
            ? 'draw-dialog'
            : modal === 'pass'
              ? 'pass-dialog'
              : undefined
        }
        aria-label={
          modal === 'pass'
            ? tr('Squishy Pass')
            : modal === 'rare'
              ? tr('Rare draw')
              : modal === 'help'
                ? tr('How to play')
                : tr('Advent calendar')
        }
      >
        <button
          type="button"
          className="close circle"
          aria-label={tr('Close')}
          onClick={close}
        >
          <IconX />
        </button>
        {modal === 'pass' ? (
          <PassDialog
            initial={selected}
            onAccess={setAccess}
            play={playPass}
            close={close}
          />
        ) : modal === 'rare' ? (
          <Suspense fallback={<p>{tr('Opening boxes…')}</p>}>
            <Mystery
              sound={sound}
              unlock={rememberDraw}
              onGuide={close}
              play={(t) => {
                rememberDraw(t);
                setToy(t);
                close();
                window.scrollTo(0, 0);
              }}
            />
          </Suspense>
        ) : modal === 'help' ? (
          <>
            <h2>{tr('How to play')}</h2>
            <p>{passSummary()}</p>
            <img className="big" alt="" src="/toys/berry-sm.webp" />
            <p>
              {tr(
                'Drag to rotate. Tap to squeeze or hold, then drag to knead. While squeezing, turn with the mouse wheel or a second finger.'
              )}
            </p>
            <p>
              <strong>{tr('Classic')}</strong>{' '}
              {tr(
                '· Hold briefly before dragging to stretch. Keep holding to pop, then release to reset.'
              )}
            </p>
            <p>
              <strong>{tr('Slow press')}</strong>{' '}
              {tr(
                '· Hold to make a deeper dent. Knead different spots to fill the meter and pop the toy. Let it rise slowly or tap the reset arrow.'
              )}
            </p>
            <p>
              <strong>{tr('Two hands')}</strong>{' '}
              {tr(
                '· Hold to squeeze from both sides. Use 360° for rotation only, with dragging or arrow keys. Both controls need WebGL 2.'
              )}
            </p>
            <p>
              {tr(
                'With the toy in focus, hold Space to squeeze. In Slow press, use the arrow keys while holding Space to move.'
              )}
            </p>
            <button type="button" className="primary" onClick={close}>
              {tr('Let’s play')}
            </button>
          </>
        ) : (
          modal && (
            <Suspense fallback={<p>{tr('Opening calendar…')}</p>}>
              <Advent play={playReward} />
            </Suspense>
          )
        )}
      </dialog>
    </main>
  );
}
