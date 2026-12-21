import {
  tr,
  languageLinks,
  languageTag,
  languages,
  codes,
  pageUrl,
} from '@/squishy/language';
import { base, passToys, passCents, cents, rareCents, usd } from './catalog';
import { odds, ranked } from './rarity';
export const passSummary = () =>
  tr(
    'Play with Dumpling, Strawberry and Kitty for free. Unlock {0} more toys and all future regular releases for {1} USD, once.',
    passToys.length,
    usd(passCents)
  );
function answers(special: boolean) {
  const passFaq = [
    [
      tr('What does Squishy Pass unlock?'),
      passSummary() + ' ' + tr('Rare toys, draw packs and gifts are separate.'),
    ],
    [
      tr('How do I restore my pass?'),
      tr(
        'Select a locked toy, choose Restore purchase and enter your checkout email. This restores regular toys on this browser only. To save a guest purchase, log in on the original browser and save the pass on your dashboard.'
      ),
    ],
  ];
  const general = [
    [
      tr('What is a squishy?'),
      tr(
        'A squishy is a soft toy that changes shape when you squeeze it and slowly returns to its original shape. On Squishy, you can play with 3D squishy toys in your browser for free.'
      ),
    ],
    [
      tr('How do I play with a squishy online?'),
      tr(
        'Drag to rotate. In Classic, hold briefly then drag to stretch, or hold for about 1.6 seconds to pop. In Slow press, knead different spots until the meter reaches 100% or release to let the toy slowly recover.'
      ),
      '/blog/three-ways-to-squeeze',
      tr('Read the dumpling play guide'),
    ],
    [
      tr('Can I play without sound?'),
      tr(
        'Yes. Use the speaker button to turn off the soft crackles, pops and bounce sounds. Your browser remembers this choice.'
      ),
    ],
    [
      tr('How does the rare squishy draw work?'),
      tr(
        'Each round shows three matching packages. The packaging determines the possible prizes. The percentages shown include empty boxes. Only the chosen package opens. Each draw has a 1 in 3 chance of a rare virtual toy. Your first draw is free. Sign up or log in on the same browser to save a win. Registering after your free draw does not give you another one.'
      ),
    ],
    [
      tr('Which squishy is the rarest?'),
      tr(
        '{0} is the rarest. Its chance is {1} per pick in {2} rounds. Each pick is independent. A friend can also choose it directly as a {3} Advent gift.',
        tr(ranked[0].name),
        odds(ranked[0]),
        tr(ranked[0].label).toLowerCase(),
        usd(rareCents)
      ),
    ],
    [
      tr('How much do extra squishy draws cost?'),
      tr(
        'One-time packs cost $9.90 for 5 draws, $19.90 for 12 or $39.90 for 30. Draws can be empty or repeat a toy. Collectibles stay in your account for play only and cannot be exchanged for money or sent as gifts.'
      ),
    ],
    [
      tr('How do I send a squishy to a friend?'),
      tr(
        'Ask your friend for their Advent link. Pick an empty door, choose a toy, add your name and a short note, then complete checkout. A classic digital gift costs {0} and a rare gift costs {1} USD, even if you’ve unlocked it for free play. Your friend can unwrap it on or after its date and play with it again anytime.',
        usd(cents),
        usd(rareCents)
      ),
      '/blog/a-calendar-full-of-notes',
      tr('Read the Advent gift guide'),
    ],
    [
      tr('How do I contact support?'),
      tr(
        'Email us at 372509446@qq.com or support@squishygame.org. We usually reply within one day.'
      ),
    ],
  ];
  const dumpling = [
    [
      tr('What is a dumpling squishy?'),
      tr(
        'A dumpling squishy is a soft toy shaped like a pleated bun. This digital version has a rounded base, a folded top and a smiling face that changes as you press the dough.'
      ),
    ],
    [
      tr('How do I squish the dumpling?'),
      tr(
        'Drag to rotate the dumpling. In Slow press, the default, knead different spots until the meter reaches 100%. In Classic, hold a pleat before dragging to stretch it or hold the center for about 1.6 seconds to pop.'
      ),
      '/blog/three-ways-to-squeeze',
      tr('Read the dumpling play guide'),
    ],
    [
      tr('What happens if I pop the dumpling?'),
      tr(
        'In Classic, the bun pops after about 1.6 seconds. Release to bring it back. In Slow press, the bun keeps its dents and pops only when you knead enough of the surface to fill the meter. It then comes back on its own.'
      ),
    ],
    [
      tr('Can I give someone a dumpling squishy?'),
      tr(
        'Yes. Open their Advent link, choose an empty door, select Dumpling and add a message before checkout. They unwrap the digital bun in their browser. No physical item is shipped.'
      ),
      '/blog/a-calendar-full-of-notes',
      tr('Read the Advent gift guide'),
    ],
  ];
  return [...(special ? dumpling : general), ...passFaq];
}
export function info(special: boolean) {
  const path = special ? '/dumpling-squishy' : '/';
  const keyword = special ? tr('Dumpling Squishy') : tr('Squishy Game');
  const title = special
    ? tr('Dumpling Squishy – Play with a Free 3D Dumpling Online')
    : tr('Squishy Game – Squeeze 3D Squishies Online, Free to Play');
  const description = special
    ? tr(
        'Play a free 3D dumpling squishy in your browser. Press, stretch and pop the smiling bao, watch the pleats bounce back and hear soft crackles.'
      )
    : tr(
        'Play a free squishy game in your browser: squeeze, stretch and pop 3D dumpling, strawberry and kitty squishies with sound. No download, works on phones.'
      );
  const url = base + pageUrl(path),
    faq = answers(special);
  const ogLocale = languageTag().replace('-', '_');
  const ogImage = special ? '/og/dumpling.png' : '/og/home.png';
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': base + '/#site',
        name: 'Squishy',
        url: base + '/',
        inLanguage: languageTag(),
      },
      {
        '@type': 'WebApplication',
        name: keyword,
        keywords: keyword,
        url,
        description,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Web browser',
        isPartOf: { '@id': base + '/#site' },
        offers: [
          {
            '@type': 'Offer',
            name: tr('Dumpling'),
            price: '0',
            priceCurrency: 'USD',
          },
          {
            '@type': 'Offer',
            name: tr('Squishy Pass'),
            description: tr(
              'All future regular toys included. No subscription.'
            ),
            price: (passCents / 100).toFixed(2),
            priceCurrency: 'USD',
            url: url + '#pass',
          },
        ],
        featureList: [
          tr('3D squeeze and stretch'),
          tr('360-degree rotation and two-handed squeezing on WebGL 2 devices'),
          tr('Interactive sound effects'),
          tr('Rare squishy blind boxes'),
          tr('Digital Advent gifts'),
        ],
      },
      ...(special
        ? []
        : [
            {
              '@type': 'ItemList',
              name: tr('Squishy rarity guide'),
              url: url + '#rarity',
              itemListElement: ranked.map((t, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                  '@type': 'Thing',
                  name: tr(t.name),
                  image: base + '/toys/' + t.id + '.webp',
                  description:
                    tr(t.tier) +
                    ' · ' +
                    tr(
                      '{0} per pick in {1} rounds.',
                      odds(t),
                      tr(t.label).toLowerCase()
                    ) +
                    ' ' +
                    tr(t.blurb),
                },
              })),
            },
          ]),
      {
        '@type': 'FAQPage',
        url: url + '#questions',
        mainEntity: faq.map(([name, text, guide]) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: {
            '@type': 'Answer',
            text,
            ...(guide ? { url: base + pageUrl(guide) } : {}),
          },
        })),
      },
    ],
  };
  return {
    faq,
    head: {
      meta: [
        { title },
        { name: 'keywords', content: keyword },
        { name: 'description', content: description },
        ...(special
          ? []
          : [
              {
                name: 'legit-verify',
                content: 'legit-bm5JY4IB7YQlXEudWuDwh4XT3y01',
              },
            ]),
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Squishy' },
        { property: 'og:locale', content: ogLocale },
        ...codes
          .filter((code) => languages[code].tag !== languageTag())
          .map((code) => ({
            property: 'og:locale:alternate',
            content: languages[code].tag.replace('-', '_'),
          })),
        {
          property: 'og:image',
          content: base + ogImage,
        },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: base + ogImage },
      ],
      links: [
        ...languageLinks(path),
        { rel: 'preload', as: 'image', href: '/toys/dumpling.webp' },
      ],
      scripts: [
        { type: 'application/ld+json', children: JSON.stringify(data) },
      ],
    },
  };
}
