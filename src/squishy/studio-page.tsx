import {
  IconSparkles,
  IconUpload,
  IconArrowRight,
  IconWand,
  IconPhotoPlus,
  IconHeart,
  IconShare3,
} from '@tabler/icons-react';
import { useEffect, useState, useRef } from 'react';
import { tr, pageUrl, language } from './language';
import { normalizeCode } from './calendar-code';
import { products } from './products';
import { ShareAdvent } from './share-advent';
import {
  studio,
  StudioError,
  asset,
  codePattern,
  finishes,
  pending,
  samples,
  samplePhoto,
  type Sample,
  type Finish,
  type Creation,
} from './studio';
import { useStudio, StudioProgress } from './studio-shelf';
import { StudioPlayer } from './studio-player';

export const studioFaq = () => [
  [
    tr('Which photos work best?'),
    tr(
      'Choose one well-lit person, pet or object facing the camera. Keep the whole subject in view. Avoid groups, shadows and clutter.'
    ),
  ],
  [
    tr('How much does it cost?'),
    tr(
      '$9.90 buys 3 creations. Credits never expire. No subscription. Studio credits are separate from the Squishy Pass and rare draws.'
    ),
  ],
  [
    tr('Is the squishy maker free?'),
    tr(
      'Playing is free. Creating costs $9.90 for 3 credits, and credits never expire. Failed jobs return your credit automatically.'
    ),
  ],
  [
    tr('How long does it take?'),
    tr(
      'Queue times vary. You can close this page and check My creations later. Failed jobs automatically return your credit.'
    ),
  ],
  [
    tr('Will it look exactly like my photo?'),
    tr(
      'AI rounds the shapes and imagines the back. Colors and small details may change. You get a digital toy, not a physical delivery.'
    ),
  ],
  [
    tr('Who can play?'),
    tr(
      'Replay for free. Anyone with your link or code can play without an account until you stop sharing or delete the toy.'
    ),
  ],
  [
    tr('What happens to my photo?'),
    tr(
      'We send the resized photo to fal.ai for processing. We store the finished toy and preview, not your source photo. You can delete the toy in My creations.'
    ),
  ],
];
function move(target: string) {
  location.hash = target;
  document
    .getElementById(target.split('=')[0])
    ?.scrollIntoView({ block: 'center' });
}
async function prepare(file: File) {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 10 * 1024 * 1024
  )
    throw Error();
  const bitmap = await createImageBitmap(file);
  try {
    if (
      bitmap.width * bitmap.height > 40000000 ||
      Math.min(bitmap.width, bitmap.height) < 128
    )
      throw Error();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 1024, 1024);
    const ratio = 1024 / Math.max(bitmap.width, bitmap.height);
    const w = ratio * bitmap.width,
      h = ratio * bitmap.height;
    ctx.drawImage(bitmap, (1024 - w) / 2, (1024 - h) / 2, w, h);
    return canvas.toDataURL('image/jpeg', 0.87);
  } finally {
    bitmap.close();
  }
}

function Examples({
  examples,
  finish,
  select,
}: {
  finish: Finish;
  select: (finish: Finish) => void;
  examples: { source: Sample; code: string; finish: Finish }[];
}) {
  const [interactive, enable] = useState(false);
  useEffect(() => enable(true), []);
  const [selected, choose] = useState<Sample>();
  const current = selected ?? examples[0]?.source ?? samples[0];
  const real = examples.find((s) => s.source === current);
  const name = (s: Sample) =>
    s === 'orange-cat'
      ? tr('Orange cat')
      : s === 'sailor'
        ? tr('Young sailor')
        : tr(products.find((p) => p.id === s)!.name);
  return (
    <section className="studio-examples">
      <div className="studio-pair">
        <div className="studio-before">
          <div className="studio-print">
            <img src={samplePhoto(current)} alt={name(current)} />
            <b>{tr(current === 'sailor' ? 'Illustration' : 'Photo')}</b>
          </div>
        </div>
        <i>
          <IconArrowRight />
        </i>
        <div className="studio-after">
          <b>✦ {tr(real ? 'AI result' : 'Handmade 3D demo')}</b>
          <StudioPlayer
            key={real?.code ?? current + finish}
            id={real?.code}
            finish={real?.finish ?? finish}
            sample={current}
          />
        </div>
      </div>
      {!real && (
        <fieldset className="studio-swatches" aria-label={tr('Pick a finish')}>
          {finishes.map((f) => (
            <button
              key={f}
              type="button"
              data-testid="studio-finish"
              disabled={!interactive}
              aria-pressed={finish === f}
              onClick={() => select(f)}
            >
              <i />
              {tr(f)}
            </button>
          ))}
        </fieldset>
      )}
      <div className="studio-samples">
        {samples.map((s) => (
          <button
            type="button"
            key={s}
            data-testid="studio-sample"
            disabled={!interactive}
            data-sample={s}
            aria-label={name(s)}
            aria-pressed={s === current}
            onClick={() => choose(s)}
          >
            <img src={samplePhoto(s)} alt="" />
          </button>
        ))}
      </div>
      <p>
        {tr(
          'Drag to rotate. Tap to squeeze or hold, then drag to knead. While squeezing, turn with the mouse wheel or a second finger.'
        )}
      </p>
    </section>
  );
}
function referral() {
  try {
    const code = sessionStorage.getItem('studio-referral');
    if (code && codePattern.test(code)) return code;
  } catch {}
}
function Shared({ code }: { code: string }) {
  const [finish, set] = useState<Finish>();
  const [error, fail] = useState(false);
  useEffect(() => {
    if (!codePattern.test(code)) {
      fail(true);
      return;
    }
    studio<{ finish: Finish }>('open', { code })
      .then((j) => set(j.finish))
      .catch(() => fail(true));
  }, [code]);
  return (
    <section className="studio-card studio-shared">
      <h1>{tr('Try my 3D squishy!')}</h1>
      {finish ? (
        <StudioPlayer id={code} finish={finish} />
      ) : (
        <p>{tr(error ? 'This toy is unavailable.' : 'Loading…')}</p>
      )}
      <a
        className="primary"
        href={pageUrl('/create')}
        onClick={() => {
          if (finish)
            try {
              sessionStorage.setItem('studio-referral', code);
            } catch {}
        }}
      >
        {tr('Make your own 3D squishy')} →
      </a>
    </section>
  );
}
function Owned({ job, refresh }: { job: Creation; refresh: () => void }) {
  const [busy, set] = useState(false);
  const [error, fail] = useState(false);
  async function change(action: string) {
    if (
      ['remove', 'feature', 'block'].includes(action) &&
      !confirm(
        tr(
          action === 'feature'
            ? 'Publish this example and enable purchases?'
            : 'Confirm this action?'
        )
      )
    )
      return;
    set(true);
    fail(false);
    try {
      await studio(action, { id: job.id });
      await refresh();
      if (action === 'remove') move('make');
    } catch {
      fail(true);
    } finally {
      set(false);
    }
  }
  return (
    <section id="mine" className="studio-card">
      <h2>
        {tr('My creations')} · {tr(job.finish)}
      </h2>
      {job.state === 'ready' ? (
        <>
          <div className="studio-after">
            <StudioPlayer id={job.id} finish={job.finish} />
          </div>
          <div className="studio-buttons">
            <button
              type="button"
              disabled={busy}
              className="soft"
              onClick={() => change(job.code ? 'revoke' : 'publish')}
              data-testid="studio-share"
            >
              <IconShare3 />
              {tr(job.code ? 'Stop sharing' : 'Share')}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => change('remove')}
            >
              {tr('Delete')}
            </button>
            {job.source && !job.featured && (
              <button
                type="button"
                disabled={busy}
                onClick={() => change('feature')}
              >
                {tr('Publish as an AI example')}
              </button>
            )}
          </div>
          {job.code && (
            <ShareAdvent
              id={job.id}
              artwork={asset(job.code, true)}
              name={tr('Squishy Studio')}
              code={job.code}
              filled={[]}
              doors={0}
            />
          )}
        </>
      ) : (
        <StudioProgress job={job} />
      )}
      {error && <p role="alert">{tr('Please try again.')}</p>}
    </section>
  );
}
export function Studio() {
  const [hash, read] = useState('');
  useEffect(() => {
    const update = () => read(location.hash.slice(1));
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const [mode, key] = hash.split('=');
  // Stripe session ids (cs_…) or Waffo purchase UUIDs from the #order hash.
  const order =
    mode === 'order' &&
    /^(cs_\w{5,220}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/.test(
      key
    )
      ? key
      : undefined;
  const { data, refetch, isError } = useStudio(order);
  const [image, photo] = useState('');
  // Keep the resized draft in this tab only during sign-in or checkout.
  function remember() {
    if (!image || source) return;
    try {
      sessionStorage.setItem(
        'studio-draft',
        JSON.stringify({ image, finish, until: Date.now() + 1800000 })
      );
    } catch {}
  }
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('studio-draft');
      sessionStorage.removeItem('studio-draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (
        draft.until > Date.now() &&
        draft.image?.startsWith('data:image/jpeg;base64,') &&
        finishes.includes(draft.finish)
      ) {
        photo(draft.image);
        select(draft.finish);
        nonce.current = crypto.randomUUID();
      }
    } catch {}
  }, []);
  const [source, sample] = useState<Sample>();
  const [finish, select] = useState<Finish>(finishes[0]);
  const [busy, wait] = useState(false);
  const [consent, agree] = useState(false);
  const [message, tell] = useState('');
  const [code, typeCode] = useState('');
  const nonce = useRef('');
  const active = data?.jobs.find(pending);
  const job =
    mode === 'mine' ? data?.jobs.find((j) => j.id === key) : undefined;
  useEffect(() => {
    if (!active) return;
    let live = true;
    const sync = () =>
      studio('sync')
        .then(() => {
          if (live) void refetch();
        })
        .catch(() => {});
    void sync();
    const timer = setInterval(sync, 10000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [active?.id, refetch]);
  useEffect(() => {
    if (data?.paid && order) {
      history.replaceState(null, '', '#make');
      read('make');
      try {
        sessionStorage.removeItem('studio-referral');
      } catch {}
      tell(tr('Payment received.'));
    }
  }, [data?.paid, order]);
  useEffect(() => {
    if (mode === 'make' || mode === 'order' || job)
      document
        .getElementById(job ? 'mine' : 'make')
        ?.scrollIntoView({ block: 'center' });
  }, [mode, job?.id]);
  async function load(file: File, example?: Sample) {
    tell('');
    photo('');
    sample(undefined);
    agree(false);
    wait(true);
    try {
      const value = await prepare(file);
      photo(value);
      sample(example);
      nonce.current = crypto.randomUUID();
    } catch {
      tell(tr('Choose a clear JPG, PNG or WebP up to 10 MB.'));
    } finally {
      wait(false);
    }
  }
  async function submit(buy: boolean) {
    wait(true);
    tell('');
    try {
      if (buy) {
        const { url } = await studio<{ url: string }>('checkout', {
          id: crypto.randomUUID(),
          locale: language(),
          referral: referral(),
        });
        remember();
        location.assign(url);
        return;
      }
      const { id } = await studio<{ id: string }>('generate', {
        id: nonce.current,
        finish,
        image,
        consent,
        source,
      });
      photo('');
      agree(false);
      sample(undefined);
      await refetch();
      move('mine=' + id);
    } catch (error) {
      if (error instanceof StudioError && error.status === 401) {
        remember();
        location.assign(pageUrl('/auth/login?next=studio'));
        return;
      }
      tell(
        buy
          ? tr('Checkout unavailable. Please try again later.')
          : tr('Please try again.')
      );
      void refetch();
    } finally {
      wait(false);
    }
  }
  if (mode === 'play')
    return (
      <div className="studio">
        <Shared key={key} code={normalizeCode(key || '')} />
      </div>
    );
  return (
    <div className="studio">
      <div className="studio-title">
        <span>
          <IconSparkles />
          {tr('Squishy Studio')}
        </span>
        <h1>{tr('Squishy Maker – Turn a Photo into a 3D Squishy')}</h1>
        <p>{tr('Turn a photo into a 3D squishy to play with and share.')}</p>
      </div>
      {job ? (
        <Owned key={job.id} job={job} refresh={refetch} />
      ) : (
        <Examples
          examples={data?.examples ?? []}
          finish={finish}
          select={select}
        />
      )}
      <div className="studio-start">
        <a className="primary" href="#make">
          <IconWand />
          {tr('Create my squishy')}
        </a>
        <b>{tr('3 creations · $9.90 USD')}</b>
      </div>
      <form
        className="studio-code"
        onSubmit={(e) => {
          e.preventDefault();
          move('play=' + normalizeCode(code));
          window.scrollTo(0, 0);
        }}
      >
        <input
          aria-label={tr('Code')}
          placeholder={tr('Enter a friend’s code')}
          value={code}
          maxLength={24}
          onChange={(e) => typeCode(e.target.value)}
        />
        <button type="submit" disabled={!codePattern.test(normalizeCode(code))}>
          {tr('Play')} →
        </button>
      </form>
      <section className="studio-steps">
        {[
          [IconPhotoPlus, tr('Choose a photo')],
          [IconSparkles, tr('Pick a finish')],
          [IconWand, tr('Generate in 3D')],
          [IconHeart, tr('Play and share')],
        ].map(([Icon, label], i) => (
          <div key={String(label)}>
            <Icon />
            <b>
              {i + 1} · {String(label)}
            </b>
          </div>
        ))}
      </section>
      <section className="studio-card" id="make">
        <h2>{tr('Create my squishy')}</h2>
        <p>{studioFaq()[0][1]}</p>
        <div className="studio-maker">
          <div>
            <label
              className="studio-drop"
              data-clarity-mask="true"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!busy && e.dataTransfer.files[0])
                  void load(e.dataTransfer.files[0]);
              }}
            >
              {image ? (
                <img src={image} alt={tr('Photo')} />
              ) : (
                <IconUpload size={42} />
              )}
              <strong>{tr('Choose a photo')}</strong>
              <small>JPG · PNG · WebP ≤ 10 MB</small>
              <input
                type="file"
                data-testid="studio-file"
                disabled={busy}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void load(file);
                  e.target.value = '';
                }}
              />
            </label>
            {data?.admin && (
              <select
                aria-label={tr('Photo')}
                value={source ?? ''}
                disabled={busy}
                onChange={async (e) => {
                  const value = e.target.value as Sample;
                  if (!value) {
                    photo('');
                    sample(undefined);
                    return;
                  }
                  const blob = await fetch(samplePhoto(value)).then((r) =>
                    r.blob()
                  );
                  await load(
                    new File([blob], value, { type: blob.type }),
                    value
                  );
                }}
              >
                <option value="">{tr('Choose a sample to generate')}</option>
                {samples.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </div>
          <div>
            <div className="studio-finishes">
              {finishes.map((f) => (
                <button
                  type="button"
                  key={f}
                  disabled={busy}
                  aria-pressed={finish === f}
                  onClick={() => select(f)}
                >
                  <i />
                  {tr(f)}
                </button>
              ))}
            </div>
            <p>{studioFaq()[1][1]}</p>
            {source && (
              <p>
                {tr('This sample uses a credit and calls the paid AI service.')}
              </p>
            )}
            {data?.member && (
              <strong data-testid="studio-credits">
                {tr('Creations left · {0}', data.credits)}
              </strong>
            )}
            {!data?.member ? (
              <a
                href={pageUrl('/auth/login?next=studio')}
                onClick={remember}
                className="primary"
              >
                {tr('Log in')}
              </a>
            ) : data.credits > 0 ? (
              <>
                <label className="studio-consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => agree(e.target.checked)}
                  />
                  {tr(
                    'I have permission to use this photo and send it to fal.ai for processing.'
                  )}
                </label>
                <button
                  type="button"
                  className="primary"
                  disabled={
                    busy || !!active || !image || !consent || !data.active
                  }
                  onClick={() => submit(false)}
                >
                  {tr('Generate · 1 credit')}
                </button>
              </>
            ) : (
              <button
                className="primary"
                type="button"
                data-testid="studio-buy"
                onClick={() => submit(true)}
                disabled={busy || !data.checkout || !!order}
              >
                {tr('3 creations · $9.90 USD')}
              </button>
            )}
            {order && (
              <output>
                {tr('Checking payment…')}{' '}
                <button type="button" onClick={() => void refetch()}>
                  {tr('Refresh')}
                </button>
              </output>
            )}
            {(isError || message) && (
              <p role="alert">{message || tr('Please try again.')}</p>
            )}
          </div>
        </div>
        {active && (
          <output className="studio-working">
            <IconSparkles />
            <StudioProgress job={active} />
          </output>
        )}
        {data?.member && (
          <a href={pageUrl('/dashboard')}>{tr('My creations')} →</a>
        )}
      </section>
      <section className="studio-card studio-about">
        <h2>{tr('An online squishy maker that runs in your browser')}</h2>
        <p>
          {tr(
            'This squishy maker turns one photo into a soft 3D squishy toy. Upload a picture of a person, pet or object, pick a finish, and the AI squishy maker shapes a toy you can squeeze, replay and share with a link or code. It works on phones and computers, and the toys you make are virtual — nothing is shipped.'
          )}
        </p>
      </section>
      <section className="studio-card studio-faq">
        <h2>{tr('How it works')}</h2>
        {studioFaq().map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
