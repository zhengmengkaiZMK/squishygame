import { test, expect } from '@playwright/test';

test('play, stretch, pop, release and change toys', async ({ page }) => {
  await page.goto('/?mode=classic');
  await expect(page.getByLabel('Overall pressure')).toHaveCount(0);
  const toy = page.getByTestId('toy');
  await expect(toy.locator('canvas')).toHaveCSS('opacity', '1');
  await toy.hover();
  await page.mouse.down();
  await expect(toy).toHaveAttribute('data-state', 'pressing');
  await page.mouse.move(700, 360);
  await expect(toy).toHaveAttribute('data-state', 'burst');
  await page.mouse.up();
  await expect(toy).toHaveAttribute('data-state', 'idle');
  await page.getByLabel('Next toy').click();
  await expect(
    page.getByRole('button', { name: 'Strawberry', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Sound').click();
  await expect(page.getByLabel('Sound')).toHaveAttribute(
    'aria-pressed',
    'false'
  );
});
test('the two playground pages contain answers without hydration', async ({
  request,
}) => {
  for (const path of ['/', '/dumpling-squishy']) {
    const res = await request.get(path);
    expect(res.ok()).toBeTruthy();
    const html = await res.text();
    expect(html).toContain('application/ld+json');
    expect(html).toContain('acceptedAnswer');
    expect(html).toContain('<summary');
  }
  expect((await request.get('/blog')).status()).toBe(200);
  const xml = await (await request.get('/sitemap.xml')).text();
  const paths = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => new URL(m[1]).pathname
  );
  const pages = [
    '/',
    '/dumpling-squishy',
    '/create',
    '/shop',
    '/blog',
    '/blog/three-ways-to-squeeze',
    '/blog/a-calendar-full-of-notes',
    '/blog/from-screen-to-shelf',
  ];
  expect(paths.sort()).toEqual(
    ['', '/zh', '/pt', '/ja', '/es', '/fr']
      .flatMap((prefix) => pages.map((page) => prefix + page))
      .sort()
  );
});
test('share with guest, reserve once, unwrap privately and play', async ({
  page,
  browser,
  baseURL,
}) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCSS('opacity', '1');
  await page.getByTestId('advent').click();
  await page.locator('input[name=name]').fill('Terry');
  await page.locator('[type=submit]').click();
  await page.getByTestId('share').click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain('#advent=');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).not.toContain('owner=');
  const id = link.split('=')[1];
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await guest.goto(link);
  await guest.locator('[data-door="1"]').click();
  await guest.locator('.choices button').nth(1).click();
  await guest.locator('input[name=name]').fill('Sam');
  await guest.locator('textarea').fill('secret message');
  const delivered = guest.waitForResponse(
    (r) =>
      r.url().includes('/api/advent') &&
      r.request().postDataJSON()?.action === 'send'
  );
  await guest.locator('[type=submit]').click();
  expect((await delivered).ok()).toBeTruthy();
  const post = (action: string, door = 1, key?: string) =>
    guest.request.post(baseURL + '/api/advent', {
      headers: { Origin: baseURL! },
      data: { id, action, door, key, name: 'Somebody', note: '', toy: 'frog' },
    });
  expect((await post('send')).status()).toBe(409);
  expect((await post('open')).status()).toBe(403);
  expect(await (await post('read')).text()).not.toContain('secret message');
  const key = await page.evaluate(
    (id) => localStorage.getItem('owner-' + id),
    id
  );
  expect((await post('send', 2)).ok()).toBeTruthy();
  expect((await post('open', 2, key!)).status()).toBe(403);
  await guest.close();
  await page.bringToFront();
  await page.getByLabel('Refresh calendar').click();
  await page.locator('[data-door="1"][data-filled=true]').click();
  await expect(page.getByText('secret message')).toBeVisible();
  await page.getByTestId('play-gift').click();
  await expect(
    page.getByRole('button', { name: 'Strawberry', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
});

const eligible = {
  steamer: [
    ['eclipse', 'Eclipse Bao', '0.10%'],
    ['sakura', 'Sakura Bao', '5.00%'],
    ['royal', 'Royal Bao', '28.23%'],
  ],
  christmas: [
    ['noel', 'Noel Belle', '0.50%'],
    ['holly', 'Holly Pudding', '7.83%'],
    ['nova', 'Nova Star', '25.00%'],
  ],
  chest: [
    ['aurora', 'Aurora Dragon', '2.00%'],
    ['prism', 'Prism Pony', '31.33%'],
  ],
};
const allRares = Object.values(eligible).flat();

test('inspect rare collectibles before spending a draw or sharing Advent', async ({
  page,
}) => {
  let picks = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/draw') && r.postDataJSON()?.action === 'pick')
      picks++;
  });
  await page.goto('/#rarity');
  await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
  const catalog = page.getByRole('region', { name: 'Rarity guide' });
  const sorted = [...allRares].sort(
    (a, b) => Number.parseFloat(a[2]) - Number.parseFloat(b[2])
  );
  await expect(catalog.getByRole('listitem')).toHaveCount(sorted.length);
  for (const [i, [, name, rate]] of sorted.entries()) {
    const item = catalog.getByRole('listitem').nth(i);
    await expect(item).toContainText(name);
    await expect(item).toContainText(rate);
  }
  await catalog.getByRole('button', { name: 'Preview Eclipse Bao' }).click();
  const preview = page.getByRole('dialog', { name: 'Eclipse Bao preview' });
  await expect(preview).toContainText(
    '0.10% per pick in bamboo steamer rounds'
  );
  await expect(preview.getByRole('button', { name: 'Play now' })).toHaveCount(
    0
  );
  const turn = preview.getByRole('button', { name: 'Rotate Eclipse Bao' });
  await expect(turn).toBeEnabled();
  await turn.press('ArrowRight');
  await expect(turn).toHaveAttribute('data-yaw', '15');
  await preview.getByRole('button', { name: 'Share Advent' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Advent calendar' })
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await catalog.getByRole('button', { name: 'Try a draw' }).click();
  await expect(page.getByTestId('rare-game')).toContainText('1 free draw');
  expect(picks).toBe(0);
});

test('one selected box, no free retry and no new trial on signup', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.squeeze canvas')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Rare draw' }).click();
  const game = page.getByTestId('rare-game');
  await expect(game.getByRole('button', { name: /mystery box/ })).toHaveCount(
    3
  );
  const picked = page.waitForResponse(
    (r) =>
      r.url().endsWith('/api/draw') &&
      r.request().postDataJSON().action === 'pick'
  );
  const themes = await game
    .locator('[data-box]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('data-wrap')));
  expect(new Set(themes).size).toBe(1);
  const pool = eligible[themes[0] as keyof typeof eligible];
  for (const [, name, rate] of pool) {
    await expect(game).toContainText(name);
    await expect(game).toContainText(rate);
  }
  await game.locator('[data-box="0"]').click();
  const { outcome, wallet } = await (await picked).json();
  expect([null, ...pool.map(([id]) => id)]).toContain(outcome.prize);
  expect(outcome).toEqual({ box: 0, prize: outcome.prize });
  expect(wallet.free).toBe(false);
  await expect(game.locator('[data-box]:enabled')).toHaveCount(0);
  if (outcome.prize) {
    await expect(
      game.getByRole('link', { name: 'Sign up & save' })
    ).toBeVisible();
    await expect(game.getByRole('link', { name: 'Log in' })).toBeVisible();
  } else {
    await expect(game).toContainText('Your box was empty.');
    for (const [, name] of allRares) await expect(game).not.toContainText(name);
  }
  await game.getByRole('button', { name: /View packs/ }).click();
  const packs = page.getByTestId('draw-packs');
  for (const label of ['5 draws$9.90', '12 draws$19.90', '30 draws$39.90'])
    await expect(packs).toContainText(label);
  await packs.getByRole('button', { name: /12 draws/ }).click();
  await packs.getByRole('link', { name: 'Create account' }).click();
  await page
    .waitForResponse((r) => r.url().endsWith('/api/auth/get-session'), {
      timeout: 1300,
    })
    .catch(() => {});
  await page.locator('[name=name]').fill('Box Player');
  await page.locator('input[type=email]').fill('e2e-draw@example.test');
  await page.locator('input[type=password]').fill('Password123!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(packs.getByRole('button', { name: /Buy 12 draws/ })).toBeVisible(
    { timeout: 10000 }
  );
  await page.goto('/dashboard');
  await expect(page.getByText(/0 draws left/)).toBeVisible();
  await expect(
    page.getByRole('link', {
      name: new RegExp(
        '^Play (' + allRares.map(([, name]) => name).join('|') + ')$'
      ),
    })
  ).toHaveCount(outcome.prize ? 1 : 0);
  await page.getByRole('link', { name: 'View draw packs' }).click();
  await expect(packs).toBeVisible();
});

test('registered first-time player gets exactly one free choice across devices', async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto('/auth/register');
  await page
    .waitForResponse((r) => r.url().endsWith('/api/auth/get-session'), {
      timeout: 1300,
    })
    .catch(() => {});
  await page.locator('[name=name]').fill('Member');
  await page.locator('input[type=email]').fill('e2e-boxes@example.test');
  await page.locator('input[type=password]').fill('Password123!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(/1 free draw/)).toBeVisible();
  await page.getByRole('link', { name: 'Rare draw' }).click();
  await page.locator('[data-box="1"]').click();
  await expect(page.getByRole('button', { name: /View packs/ })).toBeVisible();
  const second = await browser.newPage();
  try {
    await second.goto(baseURL + '/auth/login');
    await second
      .waitForResponse((r) => r.url().endsWith('/api/auth/get-session'), {
        timeout: 1300,
      })
      .catch(() => {});
    await second.locator('input[type=email]').fill('e2e-boxes@example.test');
    await second.locator('input[type=password]').fill('Password123!');
    await second.getByRole('button', { name: 'Log in' }).click();
    await expect(second.getByText(/0 draws left/)).toBeVisible();
    await second.getByRole('link', { name: 'View draw packs' }).click();
    await expect(second.getByTestId('draw-packs')).toBeVisible();
  } finally {
    await second.close();
  }
});

test('select a $9.90 rare gift, unwrap on the owner link and play it', async ({
  page,
  request,
  baseURL,
}) => {
  const created = await request.post('/api/advent', {
    data: { action: 'create', name: 'Max', starts: Date.now() },
    headers: { Origin: baseURL! },
  });
  const { id, key } = await created.json();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#advent=' + id);
  await page.locator('[data-door="1"]').click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('button', { name: 'Send demo gift · $1.99' })
  ).toBeVisible();
  for (const [, name] of [...allRares].reverse()) {
    await dialog.getByRole('button', { name }).click();
    await expect(
      dialog.getByRole('button', { name: 'Send demo gift · $9.90' })
    ).toBeEnabled();
  }
  await dialog.getByPlaceholder('Your name').fill('Chris');
  await dialog.getByRole('button', { name: 'Send demo gift · $9.90' }).click();
  await expect(dialog).toContainText('Gift delivered!');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto('/#advent=' + id + '&owner=' + key);
  await page.locator('[data-door="1"][data-filled=true]').click();
  await expect(dialog).toContainText('Mythic · Eclipse Bao');
  await page.getByTestId('play-gift').click();
  await expect(
    page.getByRole('button', { name: 'Eclipse Bao', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.squeeze canvas')).toHaveCSS('opacity', '1');
});

test('default to slow press and remember only manual mode changes across playgrounds', async ({
  page,
}) => {
  const meter = page.getByLabel('Overall pressure');
  const open = async (path: string) => {
    await page.goto(path);
    await expect(page.getByTestId('toy')).toHaveAttribute('data-ready', 'true');
  };
  await open('/dumpling-squishy');
  await expect(meter).toHaveCount(1);
  await page.getByRole('button', { name: 'Classic', exact: true }).click();
  await expect(meter).toHaveCount(0);
  await open('/');
  await expect(meter).toHaveCount(0);
  await open('/?mode=slow');
  await expect(meter).toHaveCount(1);
  await open('/dumpling-squishy');
  await expect(meter).toHaveCount(0);
});

test('knead individual spots, recover, reset and switch to classic', async ({
  page,
}) => {
  test.setTimeout(45000);
  await page.goto('/');
  const toy = page.getByTestId('toy');
  const ready = () => expect(toy).toHaveAttribute('data-ready', 'true');
  await ready();
  const meter = page.getByLabel('Overall pressure');
  await expect(meter).toHaveCount(1);
  const load = () => meter.evaluate((node: HTMLProgressElement) => node.value);
  await toy.hover();
  await page.mouse.down();
  await expect.poll(load).toBeGreaterThan(5);
  await page.mouse.up();
  await expect(toy).toHaveAttribute('data-state', 'recovering');
  expect(await load()).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Reset squishy' }).click();
  await expect(toy).toHaveAttribute('data-state', 'idle');
  expect(await load()).toBe(0);
  // Sweep a figure eight until sustained kneading breaks the bun.
  const box = (await toy.boundingBox())!;
  await toy.hover();
  await page.mouse.down();
  await expect(toy).toHaveAttribute('data-state', 'pressing');
  let phase = 0;
  await expect
    .poll(
      async () => {
        phase += 0.45;
        await page.mouse.move(
          box.x + box.width * (0.5 + 0.31 * Math.sin(phase)),
          box.y + box.height * (0.55 + 0.28 * Math.sin(2 * phase))
        );
        return toy.getAttribute('data-state');
      },
      { timeout: 30000, intervals: [150] }
    )
    .toBe('burst');
  await page.mouse.up();
  await expect(toy).toHaveAttribute('data-state', 'idle');
  expect(await load()).toBe(0);
  await page.getByTestId('select-cat').click();
  await ready();
  await toy.focus();
  await page.keyboard.down('Space');
  await page.keyboard.press('ArrowRight');
  await expect.poll(load).toBeGreaterThan(5);
  await page.keyboard.up('Space');
  await expect(toy).toHaveAttribute('data-state', 'recovering');
  await page.getByRole('button', { name: 'Classic', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Classic', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(meter).toHaveCount(0);
});

test('turn a toy without squeezing, then squeeze from both sides', async ({
  page,
}) => {
  await page.goto('/?mode=classic');
  await expect(page.getByLabel('Overall pressure')).toHaveCount(0);
  const toy = page.getByTestId('toy');
  await expect(toy).toHaveAttribute('data-ready', 'true');
  const action = (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  await action('Two hands');
  await expect(toy).toHaveAttribute('data-grip', 'two');
  await action('Rotate 360°');
  await toy.focus();
  await page.keyboard.press('ArrowRight');
  await expect(toy).toHaveAttribute('data-yaw', '15');
  await toy.hover();
  await page.mouse.down();
  await page.mouse.move(711, 372, { steps: 4 });
  await page.mouse.up();
  await expect(toy).not.toHaveAttribute('data-yaw', '15');
  await expect(toy).toHaveAttribute('data-state', 'idle');
  await action('Reset view');
  await expect(toy).toHaveAttribute('data-yaw', '0');
  await toy.focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await action('Done');
  await expect(toy).toHaveAttribute('data-yaw', '90');
  await toy.hover();
  await page.mouse.down();
  await expect(toy).toHaveAttribute('data-state', 'pressing');
  await page.mouse.up();
  await expect(toy).toHaveAttribute('data-state', 'idle');
  await action('Slow press');
  await expect(page.getByLabel('Overall pressure')).toHaveCount(1);
  await expect(toy).toHaveAttribute('data-ready', 'true');
  await expect(toy).toHaveAttribute('data-grip', 'two');
  await toy.hover();
  await page.mouse.down();
  await expect(toy).toHaveAttribute('data-state', 'pressing');
  await page.mouse.up();
  await expect(toy).toHaveAttribute('data-state', 'recovering');
  await action('One hand');
  await expect(toy).toHaveAttribute('data-grip', 'one');
});
test('both illustrated journeys launch from the homepage', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('toy')).toHaveAttribute('data-ready', 'true');
  await page.getByRole('button', { name: 'Open My Advent' }).click();
  await expect(page.locator('dialog [name=date]')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open blind boxes' }).click();
  await expect(
    page.getByTestId('rare-game').locator('[data-box]:enabled')
  ).toHaveCount(3);
});

for (const mode of ['slow', 'classic']) {
  test(
    'direct drag turns and holding keeps squeezing while rotating in ' + mode,
    async ({ page }) => {
      await page.goto(mode === 'classic' ? '/?mode=classic' : '/');
      const toy = page.getByTestId('toy');
      await expect(toy).toHaveAttribute('data-ready', 'true');
      const box = (await toy.boundingBox())!;
      await toy.hover();
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width * 0.69,
        box.y + box.height * 0.56
      );
      await page.mouse.up();
      await expect(toy).toHaveAttribute('data-state', 'idle');
      await expect(toy).not.toHaveAttribute('data-yaw', '0');
      if (mode === 'slow')
        expect(
          await page
            .locator('progress')
            .evaluate((n: HTMLProgressElement) => n.value)
        ).toBe(0);
      const angle = await toy.getAttribute('data-yaw');
      await toy.hover();
      await page.mouse.down();
      await expect(toy).toHaveAttribute('data-state', 'pressing');
      await page.mouse.move(box.x + box.width * 0.59, box.y + box.height * 0.5);
      await expect(toy).toHaveAttribute('data-yaw', angle!);
      await page.mouse.wheel(0, 100);
      await expect(toy).not.toHaveAttribute('data-yaw', angle!);
      await expect(toy).toHaveAttribute('data-state', 'pressing');
      await page.mouse.up();
      await expect(toy).not.toHaveAttribute('data-state', 'pressing');
    }
  );
}
