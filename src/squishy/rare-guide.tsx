import { tr } from '@/squishy/language';
import {
  IconRotate360,
  IconX,
  IconGift,
  IconSparkles,
} from '@tabler/icons-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { rareCents, usd, type RareToy } from './catalog';
import { odds, ranked, rankOf } from './rarity';
import { orbit, ToyView } from './view';

type Actions = {
  owned: RareToy[];
  play: (toy: RareToy) => void;
  draw: () => void;
  advent: () => void;
};

function tile(t: RareToy) {
  return { '--paper': t.tile } as CSSProperties;
}

function Preview({
  toy,
  dismiss,
  owned,
  play,
  advent,
  draw,
}: Actions & { toy: RareToy; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const turn = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const box = dialog.current!;
    box.showModal();
    let stop: (() => void) | undefined;
    let active = true;
    // Rotation only. Previewing never touches the player's wallet or collection.
    import('./scene')
      .then(({ scene }) => {
        if (!active) return;
        const view = new ToyView();
        view.rotate = true;
        const model = scene(canvas.current!, toy, view, undefined, 1.4);
        const release = orbit(turn.current!, view, () =>
          model.draw(0, 0, 0, 0, 0, 0, 0, 0)
        );
        stop = () => {
          release();
          model.dispose();
        };
        setReady(true);
      })
      .catch(() => {
        /* Keep the prerendered image when WebGL is unavailable. */
      });
    return () => {
      active = false;
      stop?.();
      box.close();
    };
  }, [toy]);
  function go(action: () => void) {
    dismiss();
    action();
  }
  return (
    <dialog
      ref={dialog}
      className="rare-preview"
      aria-label={tr('{0} preview', tr(toy.name))}
      onCancel={dismiss}
      style={tile(toy)}
    >
      <button
        className="close circle"
        type="button"
        aria-label={tr('Close preview')}
        onClick={dismiss}
      >
        <IconX />
      </button>
      <strong>
        #{rankOf(toy)} · {tr(toy.tier)}
      </strong>
      <h2>{tr(toy.name)}</h2>
      <button
        type="button"
        ref={turn}
        className="turn-toy"
        aria-label={tr('Rotate') + ' ' + tr(toy.name)}
        disabled={!ready}
      >
        {!ready && <img src={'/toys/' + toy.id + '.webp'} alt={tr(toy.name)} />}
        <canvas ref={canvas} />
      </button>
      {ready && (
        <small>
          <IconRotate360 size={20} /> {tr('Drag or use arrow keys to rotate')}
        </small>
      )}
      <p>{tr(toy.blurb)}</p>
      <p>
        {tr(
          '{0} per pick in {1} rounds. Friends can choose {2} directly for {3} through your Advent link.',
          odds(toy),
          tr(toy.label).toLowerCase(),
          tr(toy.name),
          usd(rareCents)
        )}
      </p>
      <div className="rare-actions">
        {owned.includes(toy) ? (
          <button
            className="primary"
            type="button"
            onClick={() => go(() => play(toy))}
          >
            {tr('Play now')}
          </button>
        ) : (
          <button className="primary" type="button" onClick={() => go(draw)}>
            {tr('Try a draw')}
          </button>
        )}
        <button type="button" onClick={() => go(advent)}>
          {tr('Share Advent')}
        </button>
      </div>
    </dialog>
  );
}

export function RareGuide(props: Actions) {
  const [preview, select] = useState<RareToy>();
  return (
    <section id="rarity" aria-labelledby="rarity-heading">
      <div className="rare-intro">
        <strong>
          ✦{' '}
          {tr(
            '{0} collectible squishies · {1} tiers',
            ranked.length,
            new Set(ranked.map((t) => t.tier)).size
          )}{' '}
          ✦
        </strong>
        <h2 id="rarity-heading">{tr('Rarity guide')}</h2>
        <p>
          {tr('One of three boxes holds a rare squishy. The odds below are')}{' '}
          <b>{tr('per pick in the pictured packaging')}</b>
          {tr(', including empty boxes. Tap any toy for a 360° preview.')}
        </p>
      </div>
      <ol>
        {ranked.map((t, i) => (
          <li key={t.id} style={tile(t)} data-tier={t.tier}>
            <button
              type="button"
              aria-label={tr('Preview') + ' ' + tr(t.name)}
              onClick={() => select(t)}
            >
              <span className="rare-art">
                <span className="rare-rank">#{i + 1}</span>
                <span className="rare-tier">{tr(t.tier)}</span>
                <img
                  loading="lazy"
                  src={'/toys/' + t.id + '.webp'}
                  alt={tr(t.name)}
                  width="900"
                  height="900"
                />
                <span className="rare-stars" aria-hidden="true">
                  ✦
                </span>
                <IconRotate360 size={25} />
              </span>
              <span className="rare-name">{tr(t.name)}</span>
              <span className="rare-rate">
                <img
                  loading="lazy"
                  width="34"
                  height="34"
                  src={
                    '/toys/' +
                    (t.wrap === 'chest' ? 'chest-1-sm' : t.wrap) +
                    '.webp'
                  }
                  alt=""
                />
                {tr(t.label)}
                <b>{odds(t)}</b>
              </span>
              <span className="rare-story">{tr(t.blurb)}</span>
              {props.owned.includes(t) && (
                <span className="rare-owned">{tr('✓ Ready to play')}</span>
              )}
            </button>
          </li>
        ))}
      </ol>
      <p>
        {tr(
          'Each pick is independent. Toys can repeat. Want a specific one? Share your Advent link and tell a friend its name. Each rare gift costs'
        )}{' '}
        <b>{usd(rareCents)} USD</b>.
      </p>
      <div className="rare-actions">
        <button type="button" className="primary" onClick={props.draw}>
          <IconSparkles /> {tr('Try a draw')}
        </button>
        <button type="button" onClick={props.advent}>
          <IconGift /> {tr('Share Advent')}
        </button>
      </div>
      {preview && (
        <Preview {...props} toy={preview} dismiss={() => select(undefined)} />
      )}
    </section>
  );
}
