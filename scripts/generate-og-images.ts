import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

// Generates 1200x630 Open Graph share images from the toy renders.
// Run with: node --experimental-strip-types scripts/generate-og-images.ts
// (or tsx scripts/generate-og-images.ts)

const WIDTH = 1200;
const HEIGHT = 630;
const TOY = 400;

const background = (title: string, subtitle: string) =>
  Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#12b6f5"/>
          <stop offset="1" stop-color="#0b8fd4"/>
        </linearGradient>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
      <circle cx="960" cy="315" r="250" fill="#ffffff" opacity="0.18"/>
      <text x="72" y="235" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="bold" fill="#ffffff">${title}</text>
      <text x="76" y="310" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#eaf9ff">${subtitle}</text>
      <text x="76" y="560" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#c9f0ff">squishygame.org</text>
    </svg>`
  );

const sources: Array<{
  toy: string;
  title: string;
  subtitle: string;
  output: string;
}> = [
  {
    toy: 'public/toys/dumpling.webp',
    title: 'Squishy',
    subtitle: 'Play with free 3D squishy toys online',
    output: 'public/og/home.png',
  },
  {
    toy: 'public/toys/dumpling.webp',
    title: 'Dumpling Squishy',
    subtitle: 'Squeeze a 3D bao in your browser',
    output: 'public/og/dumpling.png',
  },
  {
    toy: 'public/shop/golden-bao.webp',
    title: 'Squishy Shop',
    subtitle: 'Physical squishy toys from real makers',
    output: 'public/og/shop.png',
  },
];

await mkdir('public/og', { recursive: true });

for (const { toy, title, subtitle, output } of sources) {
  const image = await sharp(toy)
    .resize(TOY, TOY, { fit: 'inside' })
    .png()
    .toBuffer();
  await sharp(background(title, subtitle))
    .composite([
      {
        input: image,
        left: WIDTH - TOY - 60,
        top: Math.round((HEIGHT - TOY) / 2),
      },
    ])
    .png()
    .toFile(output);
  console.log('generated', output);
}
