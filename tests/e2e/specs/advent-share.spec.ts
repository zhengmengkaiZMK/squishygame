import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

test('a private owner session shares a public calendar, story and reusable code', async ({
  page,
  browser,
  request,
  baseURL,
}) => {
  const post = (data: object) =>
    request.post('/api/advent', { data, headers: { Origin: baseURL! } });
  const { id, key } = await (
    await post({ action: 'create', name: 'Jamie', starts: Date.now() })
  ).json();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (data: ShareData) =>
        sessionStorage.setItem('sharePayload', JSON.stringify(data)),
    });
  });
  await page.goto('/#advent=' + id + '&owner=' + key);
  await expect(page.locator('[data-door]')).toHaveCount(12);
  await expect(page.getByLabel('Doors filled')).toHaveAttribute('max', '12');
  const code = await page.getByTestId('calendar-code').innerText();
  const raw = code.replaceAll(' ', '');
  expect(raw).toMatch(/^[A-F0-9]{12}$/);
  expect(await (await post({ action: 'resolve', code })).json()).toEqual({
    id,
  });
  expect(await (await post({ action: 'read', id })).json()).not.toHaveProperty(
    'code'
  );
  expect((await post({ action: 'open', id, door: 1, code })).status()).toBe(
    403
  );
  const url = baseURL + '/code?c=' + raw;
  const copy = () => page.evaluate(() => navigator.clipboard.readText());
  await page.getByTestId('share').click();
  await expect.poll(copy).toBe(baseURL + '/#advent=' + id);
  await page.getByRole('button', { name: 'Copy calendar code' }).click();
  await expect.poll(copy).toBe(code);
  await page.getByRole('button', { name: 'Copy message' }).click();
  await expect.poll(copy).toContain(code);
  expect(await copy()).not.toContain(key);
  expect(await copy()).not.toContain('://');
  for (const [name, prefix] of [
    ['Messages', 'sms:'],
    ['WhatsApp', 'https://wa.me/'],
    ['X', 'https://twitter.com/intent/tweet'],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php'],
    ['Threads', 'https://www.threads.com/intent/post'],
  ]) {
    const link = await page
      .getByRole('link', { name, exact: true })
      .getAttribute('href');
    expect(link?.startsWith(prefix)).toBeTruthy();
    const payload = decodeURIComponent(link!);
    expect(payload).toContain(url);
    expect(payload).not.toContain(key);
  }
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const native = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem('sharePayload')!)
  );
  expect(native.url).toBe(url);
  expect(JSON.stringify(native)).not.toContain(key);
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'share', { value: undefined })
  );
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect.poll(copy).toContain(url);
  await page.getByRole('button', { name: 'Story pic' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Save PNG' }).click();
  const bytes = await readFile(await (await download).path());
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(1080);
  expect(bytes.readUInt32BE(20)).toBe(1920);
  await page.getByRole('button', { name: 'Back to sharing' }).click();
  await page.getByRole('button', { name: 'Copy private owner link' }).click();
  await expect.poll(copy).toContain('&owner=' + key);
  await page.reload();
  await expect(page.getByTestId('calendar-code')).toHaveText(code);
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  try {
    await guest.goto(url);
    await expect(guest.locator('[data-door]')).toHaveCount(12);
    await expect(
      guest.getByRole('heading', { name: 'Jamie’s Advent' })
    ).toBeVisible();
    await expect(guest.getByTestId('share')).toHaveCount(0);
    await guest.goto(baseURL + '/code');
    const input = guest.getByLabel('Calendar code');
    await input.fill('abcd');
    await guest.getByRole('button', { name: 'Open calendar' }).click();
    await expect(guest.getByRole('alert')).toContainText('12 characters');
    await input.fill(code.toLowerCase().replaceAll(' ', '-'));
    await guest.getByRole('button', { name: 'Open calendar' }).click();
    await guest.getByRole('button', { name: 'Door 1', exact: true }).click();
    await guest.getByPlaceholder('Your name').fill('Jules');
    await guest.getByRole('button', { name: 'Send demo gift · $1.99' }).click();
    await expect(
      guest.getByRole('heading', { name: 'Gift delivered!' })
    ).toBeVisible();
  } finally {
    await guest.close();
  }
  await page.getByLabel('Refresh calendar').click();
  await expect(page.getByRole('button', { name: 'Door 1 gift' })).toBeEnabled();
});

test('the last gift unlocks on day 12 and legacy calendars keep day 24', async ({
  page,
  request,
  baseURL,
}) => {
  const post = (data: object) =>
    request.post('/api/advent', { data, headers: { Origin: baseURL! } });
  const { id, key } = await (
    await post({
      action: 'create',
      name: 'Robin',
      starts: Date.now(),
    })
  ).json();
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  const send = (door: number) =>
    post({
      id,
      action: 'send',
      door,
      toy: 'frog',
      name: 'Jamie',
      note: 'Surprise!',
    });
  const open = (door: number) => post({ id, key, action: 'open', door });
  expect((await send(12)).ok()).toBeTruthy();
  expect((await open(12)).status()).toBe(403);
  for (const door of [13, 24]) {
    expect((await send(door)).status()).toBe(400);
    expect((await open(door)).status()).toBe(400);
  }
  // Advance only the fixture calendar in the isolated local test database.
  const setDay = (days: number) =>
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
      `UPDATE advent SET starts=${Date.now() - (days - 1) * 86400000}, door_count=${days} WHERE id='${id}'`,
    ]);
  setDay(12);
  expect(await (await open(12)).json()).toMatchObject({ note: 'Surprise!' });
  setDay(24);
  expect((await send(24)).ok()).toBeTruthy();
  await page.goto('/#advent=' + id + '&owner=' + key);
  await expect(page.locator('[data-door]')).toHaveCount(24);
  await page.locator('[data-door="24"][data-filled=true]').click();
  await expect(page.getByTestId('play-gift')).toBeVisible();
});
