import { tr, pageUrl } from '@/squishy/language';
import {
  IconArrowRight,
  IconPointerFilled,
  IconSparkles,
} from '@tabler/icons-react';
import { packs } from './draw';
import { usd } from './catalog';

function art(id: string) {
  return (
    <img
      src={'/toys/' + id + '.webp'}
      loading="lazy"
      decoding="async"
      alt=""
      width="172"
      height="172"
    />
  );
}

function guide() {
  const draws = [
    {
      title: tr('Check the odds'),
      body: tr(
        'Open Rare draw. Check the toys and odds below the boxes. Steamers, Christmas presents and purple chests each have their own set of prizes.'
      ),
      picture: (
        <>
          {art('royal-sm')}
          <IconSparkles />
        </>
      ),
    },
    {
      title: tr('Pick just one'),
      body: tr(
        'All three packages look alike. One holds a rare squishy and two are empty. Choose the left, middle or right box. Your chance of winning is 1 in 3.'
      ),
      picture: (
        <>
          {art('steamer')}
          {art('steamer')}
          {art('steamer')}
          <IconPointerFilled />
        </>
      ),
    },
    {
      title: tr('Save your win'),
      body: tr(
        'Only your pick opens. If you win as a guest, sign up or log in on the same browser to save the toy. Signed-in wins go straight to your collection. An empty box ends the round.'
      ),
      picture: (
        <>
          {art('open-steamer')}
          {art('royal-sm')}
          <IconSparkles />
        </>
      ),
    },
    {
      title: tr('Play or draw again'),
      body: tr(
        'Select a collected toy to squeeze it anytime. Your first draw is free, including before sign-up. Extra draws come in one-time packs of {0}. You can draw a duplicate.',
        packs.map((p) => tr('{0} for {1}', p.count, usd(p.cents))).join(', ')
      ),
      picture: (
        <>
          {art('prism-sm')}
          {art('royal-sm')}
          {art('nova-sm')}
        </>
      ),
    },
  ];
  const features = [
    [
      'dumpling',
      tr('Feel the squeeze'),
      tr(
        'Watch soft folds sink, hear tiny crackles and let the toy rise slowly, just like a real squishy.'
      ),
    ],
    [
      'christmas',
      tr('Gifts from friends'),
      tr(
        'Share your calendar so a friend can surprise you with a rare toy and a personal note.'
      ),
    ],
    [
      'duck',
      tr('Play right away'),
      tr(
        'Pick a free toy in your browser and squeeze it instantly. No delivery or download needed.'
      ),
    ],
    [
      'donut',
      tr('Try different textures'),
      tr(
        'Try a free toy, then explore crunchy shells and soft gel with Squishy Pass.'
      ),
    ],
    [
      'chest-1',
      tr('Collect rare finds'),
      tr(
        'Try a blind box for a chance to add a rare squishy to your collection.'
      ),
    ],
  ];
  return { draws, features };
}
export function PlayGuide({ draw }: { draw: () => void }) {
  const { draws, features } = guide();
  return (
    <section
      className="play-guide"
      id="how-to-play"
      aria-labelledby="guide-title"
    >
      <div className="guide-intro">
        <h2 id="guide-title">{tr('How to Play Squishy Game Online')}</h2>
        <p>
          {tr(
            'Pick a toy, then press and hold to squeeze. Classic pops the toy after about 1.6 seconds of holding. Slow press fills the pressure meter to 100% as you knead different spots. Two hands squeezes both sides at once. Use the speaker button to mute the sound.'
          )}
        </p>
        <a
          className="guide-advent-link"
          href={pageUrl('/blog/share-your-advent-calendar')}
        >
          {tr(
            'Want to gift squishies to friends? Read the Advent calendar guide'
          )}{' '}
          →
        </a>
      </div>
      <section className="walkthrough luck">
        <h3>{tr('Find a rare squishy')}</h3>
        <ol>
          {draws.map(({ title, body, picture }, index) => (
            <li key={title}>
              <div aria-hidden="true" className={'guide-art picture-' + index}>
                {picture}
              </div>
              <h4>
                <span>{index + 1}</span>
                {title}
              </h4>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <button type="button" className="primary" onClick={draw}>
          {tr('Open blind boxes')}
          <IconArrowRight />
        </button>
      </section>
      <section className="perks">
        <h3>{tr('Why play with an online squishy?')}</h3>
        <ul>
          {features.map(([toy, title, body]) => (
            <li key={toy}>
              {art(toy === 'christmas' ? toy : toy + '-sm')}
              <h4>{title}</h4>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
