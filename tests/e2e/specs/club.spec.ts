import { loadEnv } from 'vite';
import { createHmac, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { test, expect, type Page } from '@playwright/test';
async function ready(page: Page, path: string) {
  await page.goto(path);
  await page
    .waitForResponse((r) => r.url().endsWith('/api/auth/get-session'), {
      timeout: 1300,
    })
    .catch(() => {});
}
async function register(page: Page, name: string) {
  await ready(page, '/auth/register');
  await page.locator('[name=name]').fill(name);
  await page.locator('input[type=email]').fill('e2e-' + name + '@example.test');
  await page.locator('input[type=password]').fill('Password123!');
  await page.locator('[type=submit]').click();
  await expect(page).toHaveURL(/dashboard/, { timeout: 9000 });
}
test('external shop, member favorites, profile and password', async ({
  page,
}) => {
  test.setTimeout(60000);
  await ready(page, '/shop');
  const links = page.locator('article a[target="_blank"]');
  await expect(links).toHaveCount(12);
  for (const link of await links.all())
    expect(await link.getAttribute('href')).toMatch(
      /^https:\/\/(tabasquishy|funnysquishy)\.com\/products\//
    );
  await page.getByRole('button', { name: 'Dumplings', exact: true }).click();
  await expect(links).toHaveCount(2);
  await page.getByLabel('Save Golden Dumpling').click();
  await expect(page).toHaveURL(/auth\/login/);
  await register(page, 'player');
  await ready(page, '/admin/posts');
  await expect(page).toHaveURL(/dashboard/);
  await ready(page, '/shop');
  await page.getByLabel('Save Golden Dumpling').click();
  await expect(page.getByLabel('Save Golden Dumpling')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await ready(page, '/settings/profile');
  await page.locator('input[name=name]').fill('Mint');
  await page.getByLabel('Froggy').click();
  await page.locator('[type=submit]').click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText(/Mint/)).toBeVisible();
  await ready(page, '/settings/security');
  await page.locator('input[name=current]').fill('Password123!');
  await page.locator('input[name=password]').fill('NewPassword123!');
  await page.locator('[type=submit]').click();
  await expect(page.locator('output')).toBeVisible();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/$/);
  await ready(page, '/dashboard');
  await expect(page).toHaveURL(/auth\/login/);
  await page.locator('input[type=email]').fill('e2e-player@example.test');
  await page.locator('input[type=password]').fill('NewPassword123!');
  await page.locator('[type=submit]').click();
  await expect(page.getByLabel('Save Golden Dumpling')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});
test('authorized editor manages drafts, published stories, site settings and users', async ({
  page,
  request,
}) => {
  test.setTimeout(65000);
  await register(page, 'editor');
  execFileSync('pnpm', [
    'exec',
    'wrangler',
    'd1',
    'execute',
    'squishy',
    '--local',
    '--persist-to',
    './.wrangler/e2e-state',
    '--command',
    "UPDATE user SET role='admin' WHERE email='e2e-editor@example.test'",
  ]);
  await ready(page, '/admin/posts');
  await page.getByRole('button', { name: 'New post' }).click();
  await page.getByLabel('Title *').fill('My test story');
  await page.getByLabel('Slug').fill('test-story');
  await page.getByLabel('Story').fill('A private draft');
  await page.getByRole('button', { name: 'Save post' }).click();
  const row = page.locator('tr').filter({ hasText: 'My test story' });
  await expect(row).toBeVisible({ timeout: 20000 });
  expect((await request.get('/blog/test-story')).status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain(
    'test-story'
  );
  await row.getByLabel('Edit').click();
  await page.getByLabel('Story').fill('A published story');
  await page.getByRole('switch').click();
  await page.getByRole('button', { name: 'Save post' }).click();
  await expect(row.locator('a')).toBeVisible();
  expect(await (await request.get('/blog/test-story')).text()).toContain(
    'A published story'
  );
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    'test-story'
  );
  page.once('dialog', (d) => d.accept());
  await row.getByLabel('Delete').click();
  await expect(row).toHaveCount(0);
  expect((await request.get('/blog/test-story')).status()).toBe(404);
  await ready(page, '/admin/settings');
  await page.locator('[name=shop]').fill('Welcome to my shop');
  await page.locator('[type=submit]').click();
  await expect
    .poll(async () => await (await request.get('/shop')).text())
    .toContain('Welcome to my shop');
  await ready(page, '/admin/users');
  await page.locator('input[type=search]').fill('e2e-editor');
  await expect(page.getByText('e2e-editor@example.test')).toBeVisible();
});

test('a settled pack supports exactly five more openings on the account', async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await register(page, 'draw-pack');
  await expect(page.getByText(/1 free draw/)).toBeVisible();
  // Simulate an already settled checkout only inside the isolated Playwright D1.
  execFileSync('pnpm', [
    'exec',
    'wrangler',
    'd1',
    'execute',
    'squishy',
    '--local',
    '--persist-to',
    './.wrangler/e2e-state',
    '--command',
    "INSERT INTO draw_play(request_id,device,user_id,trial,box,prize) SELECT 'trial-pack','fixture',id,1,1,'royal' FROM user WHERE email='e2e-draw-pack@example.test'; INSERT INTO draw_order(purchase,user_id,quantity,price_cents,state) SELECT 'cs_pack_test',id,5,990,'paid' FROM user WHERE email='e2e-draw-pack@example.test';",
  ]);
  await page.goto('/#draw?order=cs_pack_test');
  const game = page.getByTestId('rare-game');
  await expect(game).toContainText('Payment confirmed');
  for (let remaining = 5; remaining > 0; remaining--) {
    await expect(game).toContainText(remaining + ' draw');
    await game.locator('[data-box="2"]').click();
    if (remaining > 1)
      await game
        .getByRole('button', {
          name: 'Draw again · ' + (remaining - 1) + ' left',
        })
        .click();
    else await game.getByRole('button', { name: /View packs/ }).click();
  }
  await expect(page.getByTestId('draw-packs')).toBeVisible();
  await page.goto('/dashboard');
  await expect(page.getByText(/0 draws left/)).toBeVisible();
  await page.getByRole('link', { name: 'Play Royal Bao' }).click();
  await expect(page.getByTestId('toy')).toHaveAccessibleName(/Royal Bao/);
});

test('one regular pass covers new toys, email recovery and an original browser account claim', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(75000);
  const id = randomUUID(),
    device = randomUUID();
  const email = 'e2e-' + id + '@example.test';
  // The local Worker loads its bindings from Vite's mode-specific env files.
  const key =
    loadEnv('e2e', process.cwd(), 'BETTER_AUTH_SECRET').BETTER_AUTH_SECRET ||
    'e2e-better-auth-secret';
  const hash = (value: string) =>
    createHmac('sha256', key)
      .update('pass:' + value)
      .digest('base64');
  const status = (target: Page, action = 'status') =>
    target.evaluate(async (action) => {
      const r = await fetch('/api/pass', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      return r.json();
    }, action);
  const locked = page.locator('[data-locked=true]');
  await ready(page, '/#pass?toy=soap&cancel=1');
  await expect(page.getByTestId('pass-buy')).toBeEnabled();
  await expect(locked).toHaveCount(16);
  await expect(page.locator('[data-locked=false]')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await page.getByTestId('select-donut').click();
  await expect(page.getByTestId('pass-buy')).toBeEnabled();
  await page.getByTestId('pass-restore').click();
  const enterEmail = async (target: Page, value: string) => {
    await target.locator('dialog input[name=email]').fill(value);
    await target.locator('dialog button[type=submit]').click();
  };
  await enterEmail(page, email);
  await expect(page.getByTestId('pass').getByRole('alert')).toBeVisible();
  await expect(locked).toHaveCount(16);
  execFileSync('pnpm', [
    'exec',
    'wrangler',
    'd1',
    'execute',
    'squishy',
    '--local',
    '--persist-to',
    './.wrangler/e2e-state',
    '--command',
    `INSERT INTO pass_order(purchase,reference,device,price_cents,state,email_hash) VALUES ('cs_${id}','${id}','${hash('browser:' + device)}',499,'paid','${hash('email:' + email)}')`,
  ]);
  await page
    .context()
    .addCookies([
      { name: 'sq_pass', value: device, url: baseURL!, httpOnly: true },
    ]);
  await page.goto('/?paid=1#pass?toy=soap&order=' + id);
  await expect(page.getByTestId('pass-play')).toBeEnabled();
  await page.getByTestId('pass-play').click();
  await expect(locked).toHaveCount(0);
  await expect(page.getByTestId('select-soap')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.reload();
  await expect(locked).toHaveCount(0);
  const donut = page.getByTestId('select-donut');
  await donut.click();
  await expect(donut).toHaveAttribute('aria-pressed', 'true');
  // The unlocked donut has a hole. Pressing its center must miss the dough.
  const toy = page.getByTestId('toy');
  await expect(toy).toHaveAttribute('data-ready', 'true');
  await toy.click();
  await expect(toy).toHaveAttribute('data-state', 'idle');
  expect(
    await page
      .getByLabel('Overall pressure')
      .evaluate((node: HTMLProgressElement) => node.value)
  ).toBe(0);
  const other = await browser.newPage({ baseURL });
  try {
    await ready(other, '/zh/#pass');
    await other.getByTestId('pass-restore').click();
    await enterEmail(other, email.toUpperCase());
    await other.getByTestId('pass-play').click();
    await other.reload();
    await expect(other.locator('[data-locked=true]')).toHaveCount(0);
    await register(other, 'restored');
    expect(await status(other, 'claim')).toMatchObject({
      active: true,
      claimable: false,
      account: false,
    });
  } finally {
    await other.close();
  }
  await register(page, 'passbuyer');
  await page.getByTestId('save-pass').click();
  await expect
    .poll(() => status(page))
    .toMatchObject({ account: true, claimable: false });
  await page.context().clearCookies({ name: 'sq_pass' });
  await page.goto('/');
  await expect(locked).toHaveCount(0);
  expect(await status(page)).toMatchObject({ account: true, active: true });
});

test('private feedback survives registration, admin review and a dashboard reload', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(75000);
  const staff = await browser.newPage({ baseURL });
  const other = await browser.newPage({ baseURL });
  const message = 'feedback ' + randomUUID();
  const reply = 'reply ' + randomUUID();
  const item = (target: Page) =>
    target.getByTestId('feedback-item').filter({ hasText: message });
  try {
    await ready(page, '/');
    await expect(page.getByTestId('toy')).toHaveAttribute('data-ready', 'true');
    await page.getByTestId('feedback-open').click();
    const text = page.locator('textarea[name=feedback]');
    await text.fill('   ');
    await expect(page.getByTestId('feedback-submit')).toBeDisabled();
    await text.fill(message);
    await page.getByTestId('feedback-register').click();
    await expect(page).toHaveURL(/register\?next=feedback/);
    await page.locator('[name=name]').fill('author');
    await page
      .locator('input[type=email]')
      .fill('e2e-feedback-author@example.test');
    await page.locator('input[type=password]').fill('Password123!');
    await page.locator('form [type=submit]').click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 9000 });
    await expect(text).toHaveValue(message);
    await page.getByTestId('feedback-submit').click();
    await page.locator('[data-testid=feedback-sent] a').click();
    await expect(item(page)).toHaveCount(1);
    await expect(item(page).getByTestId('feedback-answer')).toHaveCount(0);

    await register(staff, 'support');
    execFileSync('pnpm', [
      'exec',
      'wrangler',
      'd1',
      'execute',
      'squishy',
      '--local',
      '--persist-to',
      './.wrangler/e2e-state',
      '--command',
      "UPDATE user SET role='admin' WHERE email='e2e-support@example.test'",
    ]);
    await ready(staff, '/admin/feedback');
    await staff.getByTestId('feedback-pending').click();
    await item(staff).getByTestId('feedback-reply').click();
    await item(staff).locator('textarea[name=reply]').fill(reply);
    await item(staff).getByTestId('feedback-send-reply').click();
    await expect(item(staff)).toHaveCount(0);
    await staff.getByTestId('feedback-answered').click();
    await expect(item(staff).getByTestId('feedback-answer')).toContainText(
      reply
    );
    await expect(item(staff).getByTestId('feedback-reply')).toHaveCount(0);
    await page.reload();
    await expect(item(page).getByTestId('feedback-answer')).toContainText(
      reply
    );

    await register(other, 'unrelated');
    await ready(other, '/admin/feedback');
    await expect(other).toHaveURL(/dashboard/);
    await other.getByTestId('feedback-open').click();
    await other.locator('textarea[name=feedback]').fill('separate question');
    await other.getByTestId('feedback-submit').click();
    await other.locator('[data-testid=feedback-sent] a').click();
    await expect(other.getByTestId('feedback-item')).toContainText(
      'separate question'
    );
    await expect(item(other)).toHaveCount(0);
    await expect(other.getByTestId('feedback-answer')).toHaveCount(0);
  } finally {
    await staff.close();
    await other.close();
  }
});

test('account credentials cannot submit via GET during page startup', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    for (const path of ['/auth/register?next=feedback', '/auth/login']) {
      await page.goto(path);
      await expect(page.locator('form')).toHaveAttribute('method', 'post');
      await expect(page.locator('form button[type=submit]')).toBeDisabled();
    }
  } finally {
    await page.close();
  }
});
