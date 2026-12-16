import { tr, pageUrl } from '@/squishy/language';
import { formatCode } from './calendar-code';

async function toy(id: string) {
  const img = new Image();
  img.src = '/toys/' + id + '.webp';
  await img.decode();
  return img;
}

// Only public information belongs on the exported card.
export async function makeStory(
  name: string,
  code: string,
  host: string,
  filled: number[],
  doors: number,
  artwork?: string
) {
  const [bao, star, pony] = await Promise.all([
    toy('royal'),
    toy('nova'),
    toy('prism'),
    document.fonts.load('700 86px Fredoka'),
    document.fonts.load('400 100px Chewy'),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;
  const blue = '#164675';
  const sky = ctx.createLinearGradient(0, 0, 120, 1920);
  sky.addColorStop(0, '#05acf2');
  sky.addColorStop(0.58, '#6edfff');
  sky.addColorStop(1, '#8678f7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 1920);
  function label(
    text: string,
    y: number,
    size: number,
    color: string,
    width = 900,
    font = '700 Fredoka'
  ) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = font.replace(' ', ' ' + size + 'px ');
    ctx.fillText(text, 540, y, width);
  }
  function card(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string
  ) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function sticker(
    image: HTMLImageElement,
    x: number,
    y: number,
    size: number,
    angle: number
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.shadowColor = '#2869ad55';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 15;
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  for (let i = 0; i < 50; i++) {
    const x = (i * 313 + 31) % 1070,
      y = (i * 243 + 52) % 1830;
    const size = 16 + (i % 6) * 7;
    ctx.fillStyle = i % 3 ? '#ffffffb0' : '#fff186';
    ctx.font = size + 'px sans-serif';
    ctx.fillText('✦', x, y);
  }
  label('Squishy', 218, 102, '#078ed5', 820, '400 Chewy');
  label('Squishy', 208, 102, '#ffec36', 820, '400 Chewy');
  if (artwork) {
    const img = new Image();
    img.src = artwork;
    await img.decode();
    label(tr('Try my 3D squishy!'), 365, 76, 'white');
    card(62, 467, 956, 1191, 72, 'white');
    sticker(img, 540, 960, 852, 0);
    card(92, 1430, 896, 175, 50, '#eee2ff');
    label(tr('Code'), 1496, 36, blue);
    label(formatCode(code), 1566, 58, '#582aa0', 836, '700 monospace');
  } else {
    label(tr('{0}’s Advent', name), 350, 97, '#198edc');
    label(tr('{0}’s Advent', name), 340, 97, 'white');
    label(tr('Pick a door and surprise me!'), 418, 49, blue);
    card(62, 679, 956, 1000, 72, '#4874d277');
    card(62, 658, 956, 1000, 72, 'white');
    sticker(star, 255, 617, 275, -0.19);
    sticker(pony, 824, 607, 287, 0.17);
    sticker(bao, 540, 606, 353, 0);
    const colors = ['#cef2ff', '#e8ddff', '#ffedb4', '#ffe2ed'];
    const columns = doors === 12 ? 4 : 6;
    const width = (852 + 18) / columns - 18;
    const height = (520 + 20) / (doors / columns) - 20;
    for (let i = 0; i < doors; i++) {
      const col = i % columns,
        row = Math.floor(i / columns),
        x = 114 + col * (width + 18),
        y = 803 + row * (height + 20);
      const taken = filled.includes(i + 1);
      card(x, y + 7, width, height, 29, taken ? '#f896b4' : '#9bc5dd4f');
      card(
        x,
        y,
        width,
        height,
        29,
        taken ? '#ffb9d7' : colors[(col + row) % colors.length]
      );
      ctx.font = '700 ' + Math.round(height * 0.44) + 'px Fredoka';
      ctx.fillStyle = blue;
      ctx.fillText(String(i + 1), x + width / 2, y + height * 0.65);
      if (taken) {
        ctx.font = '30px sans-serif';
        ctx.fillStyle = '#b61760';
        ctx.fillText('♥', x + width - 23, y + 35);
      }
    }
    label(
      tr('{0} of {1} doors filled', filled.length, doors),
      1399,
      42,
      '#486489'
    );
    card(112, 1445, 856, 162, 45, '#f2eaff');
    label(tr('MY CALENDAR CODE'), 1499, 32, '#7245b8');
    label(formatCode(code), 1571, 69, '#582aa0', 795, '700 monospace');
  }
  label(tr('Enter my code at'), 1738, 43, 'white');
  label(host + pageUrl(artwork ? '/create' : '/code'), 1812, 60, '#fffa9f');
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), 'image/png')
  );
  return new File(
    [blob],
    (artwork ? 'squishy-studio-' : 'squishy-advent-') + code + '.png',
    {
      type: 'image/png',
    }
  );
}
