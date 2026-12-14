import { test, expect } from '@playwright/test';

// Exercise the real bootstrap without reporting local sessions to either service.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/www\.(clarity\.ms|pvuv\.ai)\//, (route) =>
    route.fulfill({ contentType: 'application/javascript', body: '' })
  );
});

test('the production head loads the configured Clarity project once per language', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith('https://www.clarity.ms/tag/'))
      requests.push(request.url());
  });
  const tag = 'https://www.clarity.ms/tag/e2eclarity';
  for (const prefix of ['', '/zh', '/pt', '/ja', '/es', '/fr']) {
    const response = await page.goto(prefix + '/');
    const head = (await response!.text()).split('</head>')[0];
    expect(head.match(/id="clarity-analytics"/g)).toHaveLength(1);
    await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
    await expect(
      page.locator('head script[async][src="' + tag + '"]')
    ).toHaveCount(1);
    await expect(
      page.locator('head script[defer][src="https://www.pvuv.ai/f.js"]')
    ).toHaveCount(1);
    expect(requests.splice(0)).toEqual([tag]);
  }
});

test('the production Worker serves crawler-readable pages and real play controls', async ({
  page,
  request,
  baseURL,
}) => {
  const robots = await (await request.get('/robots.txt')).text();
  for (const agent of [
    'Googlebot',
    'OAI-SearchBot',
    'ClaudeBot',
    'PerplexityBot',
  ]) {
    expect(robots).toContain('User-agent: ' + agent);
    const res = await request.get('/dumpling-squishy', {
      headers: { 'User-Agent': agent },
    });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('acceptedAnswer');
  }
  for (const path of ['/', '/dumpling-squishy']) {
    await page.goto(path);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      baseURL + path
    );
    const json = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!
    );
    expect(
      json['@graph'].some(
        (item: Record<string, string>) => item['@type'] === 'WebApplication'
      )
    ).toBeTruthy();
    const toy = page.getByTestId('toy');
    await expect(toy.locator('canvas')).toHaveCSS('opacity', '1');
    await toy.focus();
    await page.keyboard.down('Space');
    await expect(toy).toHaveAttribute('data-state', 'pressing');
    await expect(page.getByLabel('Overall pressure')).not.toHaveJSProperty(
      'value',
      0
    );
    await page.keyboard.up('Space');
    await expect(toy).toHaveAttribute('data-state', 'recovering');
    await page.getByRole('button', { name: 'Reset squishy' }).click();
    await expect(toy).toHaveAttribute('data-state', 'idle');
  }
});
test('demo payments are disabled outside local development', async ({
  request,
  baseURL,
}) => {
  const post = (data: object) =>
    request.post('/api/advent', { data, headers: { Origin: baseURL! } });
  const created = await post({
    action: 'create',
    name: 'Preview',
    starts: Date.now(),
  });
  expect(created.ok()).toBeTruthy();
  const { id } = await created.json();
  const board = await post({ action: 'read', id });
  const { mode } = await board.json();
  expect(mode).not.toBe('demo');
  if (mode === 'off') {
    const sent = await post({
      action: 'send',
      id,
      door: 1,
      toy: 'royal',
      name: 'Sam',
      note: '',
    });
    expect(sent.status()).toBe(503);
    expect(
      (await (await post({ action: 'read', id })).json()).gifts
    ).toHaveLength(0);
  }
});

test('public catalog and published stories work without a session', async ({
  page,
  request,
}) => {
  const shop = await request.get('/shop');
  expect(shop.status()).toBe(200);
  expect(await shop.text()).toContain('https://funnysquishy.com/products/');
  await page.goto('/shop');
  await expect(page.locator('article a[target=_blank]')).toHaveCount(12);
  await page.goto('/blog');
  await page.locator('a[href="/blog/three-ways-to-squeeze"]').click();
  await expect(page.locator('article h1')).toBeVisible();
  await page.goto('/admin/users');
  await expect(page).toHaveURL(/auth\/login/);
  await expect(page.locator('input[type=password]')).toBeVisible();
});

test('production opens the 3D mystery packages and resolves a free draw', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.squeeze canvas')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Rare draw' }).click();
  const game = page.getByTestId('rare-game');
  await expect(game.getByRole('button', { name: /mystery box/ })).toHaveCount(
    3
  );
  await expect(game.locator('.box-backup')).toHaveCount(0);
  await game.locator('[data-box="2"]').click();
  await expect(game.getByRole('button', { name: /View packs/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(game).toHaveCount(0);
});

test('a public calendar invitation resolves in the production worker', async ({
  page,
  request,
  baseURL,
}) => {
  const post = (data: object) =>
    request.post('/api/advent', { data, headers: { Origin: baseURL! } });
  const { id, key } = await (
    await post({ action: 'create', name: 'Terry', starts: Date.now() })
  ).json();
  const { code } = await (await post({ action: 'read', id, key })).json();
  const form = await request.get('/code');
  expect(await form.text()).toContain('noindex');
  await page.goto('/code?c=' + code);
  await expect(
    page.getByRole('heading', { name: 'Terry’s Advent' })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Door 1', exact: true })
  ).toBeEnabled();
  await expect(page.getByTestId('share')).toHaveCount(0);
});

test('localized production pages hydrate and keep the chosen language', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/zh/');
  await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
  await expect(
    page.getByRole('heading', { name: '饺子捏捏乐', exact: true })
  ).toBeVisible();
  await page.getByRole('combobox').selectOption('fr');
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
  await page.getByRole('link', { name: 'Blog', exact: true }).click();
  await expect(page).toHaveURL(/\/fr\/blog$/);
  await expect(
    page.getByRole('link', { name: /Trois façons de presser un ravioli/ })
  ).toBeVisible();
  expect(errors).toEqual([]);
});
