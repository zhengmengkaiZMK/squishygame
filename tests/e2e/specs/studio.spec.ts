import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { testMesh } from '../fixtures/studio-glb';

test('Studio guest tries examples, signs up, opens a private creation and revokes anonymous play', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(100000);
  await page.goto('/');
  await page.getByTestId('studio-nav').click();
  await expect(page).toHaveURL(/\/create$/);
  const toy = page.getByTestId('toy');
  await expect(toy).toHaveAttribute('data-ready', 'true', { timeout: 15000 });
  await page.getByTestId('studio-finish').nth(1).click();
  await expect(page.getByTestId('studio-finish').nth(1)).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(toy).toHaveAttribute('data-ready', 'true');
  await toy.focus();
  await page.keyboard.down('Space');
  await expect(toy).toHaveAttribute('data-state', 'pressing');
  await page.keyboard.up('Space');
  await page.getByTestId('studio-rotate').click();
  await toy.press('ArrowRight');
  await expect(toy).toHaveAttribute('data-yaw', /^[1-9]/);
  await page.getByTestId('studio-sample').nth(2).click();
  await expect(toy).toHaveAttribute('data-ready', 'true');
  await page
    .getByTestId('studio-file')
    .setInputFiles('public/shop/ragdoll.webp');
  await expect(page.locator('img[src^="data:image/jpeg"]')).toHaveCount(1);
  await page.locator('a[href*="login?next=studio"]').click();
  await page.locator('a[href*="register?next=studio"]').click();
  const email = 'e2e-studio-' + randomUUID() + '@example.test';
  await page.locator('input[name=name]').fill('Artist');
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill('Password123!');
  await page.locator('[type=submit]').click();
  await expect(page).toHaveURL(/create#make/, { timeout: 12000 });
  await expect(page.getByTestId('studio-buy')).toBeDisabled();
  const id = randomUUID();
  const args = ['--local', '--persist-to', './.wrangler/e2e-state'];
  execFileSync('pnpm', [
    'exec',
    'wrangler',
    'd1',
    'execute',
    'squishy',
    ...args,
    '--command',
    `INSERT INTO studio_job(id,user_id,nonce,finish,state) SELECT '${id}',id,'one','Glitter','ready' FROM user WHERE email='${email}'`,
  ]);
  execFileSync(
    'pnpm',
    [
      'exec',
      'wrangler',
      'r2',
      'object',
      'put',
      'squishy-studio-private/' + id + '.glb',
      ...args,
      '--pipe',
    ],
    { input: testMesh() }
  );
  await page.goto('/dashboard');
  await page.locator('a[href$="' + id + '"]').click();
  const own = page.locator('#mine').getByTestId('toy');
  await expect(own).toHaveAttribute('data-ready', 'true', { timeout: 10000 });
  expect((await request.get('/api/studio?key=' + id)).status()).toBe(404);
  await page.getByTestId('studio-share').click();
  const url = await page
    .locator('a[href^="https://www.facebook.com/sharer"]')
    .getAttribute('href');
  const share = new URL(url!).searchParams.get('u')!;
  const guest = await browser.newPage();
  await guest.goto(share);
  await expect(guest.getByTestId('toy')).toHaveAttribute('data-ready', 'true', {
    timeout: 10000,
  });
  const key = new URL(share).hash.split('=')[1];
  expect((await request.get('/api/studio?key=' + key)).status()).toBe(200);
  await page.getByTestId('studio-share').click();
  await expect
    .poll(async () => (await request.get('/api/studio?key=' + key)).status())
    .toBe(404);
  await guest.close();
});

test('localized hero opens Studio and the sailor can turn and squeeze for free', async ({
  page,
}) => {
  await page.goto('/zh/');
  await page.getByTestId('studio-hero').click();
  await expect(page).toHaveURL(/\/zh\/create$/);
  const sailor = page.locator('[data-sample="sailor"]');
  await sailor.click();
  await expect(sailor).toHaveAttribute('aria-pressed', 'true');
  const toy = page.getByTestId('toy');
  await expect(toy).toHaveAttribute('data-ready', 'true');
  const box = (await toy.boundingBox())!;
  await toy.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.5);
  await page.mouse.up();
  await expect(toy).not.toHaveAttribute('data-yaw', '0');
  await expect(toy).toHaveAttribute('data-state', 'idle');
  await toy.click();
  await expect(toy).toHaveAttribute('data-state', 'recovering');
  await expect
    .poll(() =>
      page.locator('progress').evaluate((n: HTMLProgressElement) => n.value)
    )
    .toBeGreaterThan(0);
});
