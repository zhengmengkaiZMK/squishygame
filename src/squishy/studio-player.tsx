import {
  IconVolume,
  IconVolumeOff,
  IconRotate360,
  IconRefresh,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toys } from './catalog';
import { tr } from './language';
import { ToyView } from './view';
import { SlowPlay } from './slow-play';
import { Play } from './play';
import { SquishSound } from './sound';
import { samplePhoto, asset, type Finish, type Sample } from './studio';
import type { StudioMesh } from './studio-mesh';

function Stage({ mesh }: { mesh: StudioMesh }) {
  const [view] = useState(() => Object.assign(new ToyView(), { studio: mesh }));
  const [sound] = useState(() => new SquishSound());
  const [slow, setSlow] = useState(true);
  const [dual, setDual] = useState(false);
  const [rotate, setRotate] = useState(false);
  const [mute, setMute] = useState(false);
  const [support, setSupport] = useState(true);
  const toy =
    toys[
      mesh.sample === 'strawberry' ? 1 : mesh.sample === 'orange-cat' ? 2 : 0
    ];
  useEffect(() => () => sound.dispose(), [sound]);
  useEffect(() => {
    view.onSupport = setSupport;
    view.dual = dual;
    view.rotate = rotate;
    view.redraw?.();
  }, [dual, rotate, view]);
  const Player = slow ? SlowPlay : Play;
  return (
    <>
      <div className="studio-stage" data-rotate={rotate} data-dual={dual}>
        <Player toy={toy} view={view} sound={sound} />
        <button
          className="studio-mute"
          type="button"
          aria-label={tr('Sound')}
          aria-pressed={!mute}
          onClick={() => {
            sound.mute(!mute);
            setMute(!mute);
          }}
        >
          {mute ? <IconVolumeOff /> : <IconVolume />}
        </button>
      </div>
      {support ? (
        <div className="studio-tools">
          {rotate ? (
            <button type="button" onClick={() => view.reset()}>
              <IconRefresh size={17} />
              {tr('Reset view')}
            </button>
          ) : (
            <>
              <button
                type="button"
                aria-pressed={slow}
                onClick={() => setSlow(!slow)}
              >
                {tr(slow ? 'Slow press' : 'Classic')}
              </button>
              <button
                type="button"
                aria-pressed={dual}
                onClick={() => setDual(!dual)}
              >
                {tr(dual ? 'Two hands' : 'One hand')}
              </button>
            </>
          )}
          <button
            type="button"
            data-testid="studio-rotate"
            aria-pressed={rotate}
            onClick={() => setRotate(!rotate)}
          >
            <IconRotate360 size={18} />
            {rotate ? tr('Done') : '360°'}
          </button>
        </div>
      ) : (
        <p>{tr('Enable WebGL to play in 3D.')}</p>
      )}
    </>
  );
}
export function StudioPlayer({
  id,
  finish,
  sample,
}: {
  id?: string;
  finish: Finish;
  sample?: Sample;
}) {
  const [model, setModel] = useState<StudioMesh>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!id) return;
    const abort = new AbortController();
    let cleanup: (() => void) | undefined;
    import('./studio-mesh')
      .then(({ readMesh }) => readMesh(asset(id), abort.signal))
      .then((m) => {
        if (abort.signal.aborted) return m.dispose();
        cleanup = m.dispose;
        setModel({ finish, parts: m.parts, preview: asset(id, true) });
      })
      .catch(() => {
        if (!abort.signal.aborted) fail(true);
      });
    return () => {
      abort.abort();
      cleanup?.();
    };
  }, [id, finish]);
  if (id && !model)
    return (
      <div className="studio-loading">
        {failed ? tr('This toy is unavailable.') : tr('Loading…')}
      </div>
    );
  return (
    <Stage mesh={model ?? { finish, sample, preview: samplePhoto(sample!) }} />
  );
}
