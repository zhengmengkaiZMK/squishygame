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
