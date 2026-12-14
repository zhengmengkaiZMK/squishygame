import { tr, pageUrl } from '@/squishy/language';
import {
  IconArrowRight,
  IconGift,
  IconHeartFilled,
  IconLink,
  IconPointerFilled,
  IconMessageCircleFilled,
  IconSparkles,
} from '@tabler/icons-react';
import { cents, doors, rareCents, usd } from './catalog';
import { packs } from './draw';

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

function Calendar() {
  return (
    <div className="mini-calendar">
      {Array.from({ length: doors }, (_, n) => (
        <i key={n}>{n === 2 || n === 9 ? <IconGift /> : n + 1}</i>
      ))}
    </div>
  );
}

function guide() {
  const adventures = [
    {
      title: tr('Make your calendar'),
      body: tr(
        'Open My Advent, enter a nickname and choose the first day. Select Create my calendar to get {0} numbered doors. Save your private owner link for other devices.',
        doors
      ),
      picture: (
        <>
          <Calendar />
          {art('berry-sm')}
        </>
      ),
    },
    {
      title: tr('Invite your friends'),
      body: (
        <>
          {tr(
            'Send the guest link with Copy link, Messages, Share or your favorite social app. For Snapchat, TikTok or Instagram, post a Story pic and ask friends to enter the code at'
          )}{' '}
          <a href={pageUrl('/code')}>{tr('the code page')}</a>
          {tr('. Keep your owner link private.')}
        </>
      ),
      picture: (
        <>
          <div className="bubble-chat">
            <IconLink />
            {tr('Copy link')}
          </div>
          <IconMessageCircleFilled />
          {art('bunny-sm')}
        </>
      ),
    },
    {
      title: tr('A friend fills a door'),
      body: tr(
        'Your friend opens the invitation, picks an empty door and chooses a digital gift. They add their name and a note, then pay {0} for a classic squishy or {1} for a rare one.',
        usd(cents),
        usd(rareCents)
      ),
      picture: (
        <>
          {art('christmas')}
          {art('nova-sm')}
          <IconHeartFilled />
        </>
      ),
    },
    {
      title: tr('Unwrap and play'),
      body: tr(
        'One door unlocks each day from your chosen start date. Return to My Advent, open a filled door on or after its day and read the note. Tap Squish my gift to start playing.'
      ),
      picture: (
        <>
          <div className="gift-note">
            <IconHeartFilled /> {tr('For you!')}
          </div>
          {art('prism-sm')}
        </>
      ),
    },
  ];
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
        'Explore eight free designs and eight rares, from bouncy rubber to slow-rising foam.'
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
  return { adventures, draws, features };
}
export function PlayGuide({
  advent,
  draw,
}: {
  advent: () => void;
  draw: () => void;
}) {
  const { adventures, draws, features } = guide();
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
            'Pick a toy and hold to squeeze it. Try Slow press to knead one spot at a time, or Two hands to squeeze from both sides. Share a {0}-day calendar to get gifts from friends, or open a blind box for a chance at a rare squishy.',
            doors
          )}
        </p>
      </div>
      {[adventures, draws].map((steps, i) => (
        <section
          key={steps[0].title}
          className={i ? 'walkthrough luck' : 'walkthrough friends'}
        >
          <h3>
            {i ? tr('Find a rare squishy') : tr('Share My Advent with friends')}
          </h3>
          <ol>
            {steps.map(({ title, body, picture }, index) => (
              <li key={title}>
                <div
                  aria-hidden="true"
                  className={'guide-art picture-' + index}
                >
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
          <button type="button" className="primary" onClick={i ? draw : advent}>
            {i ? tr('Open blind boxes') : tr('Open My Advent')}
            <IconArrowRight />
          </button>
        </section>
      ))}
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
