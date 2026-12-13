import { test, expect } from '@playwright/test';

test('language selection preserves the page, game settings and links across visits', async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?mode=slow#rarity');
  const picker = page.getByRole('combobox');
  for (const [code, title] of [
    ['zh', '饺子捏捏乐'],
    ['pt', 'Squishy Bolinho'],
    ['ja', 'おまんじゅうスクイーズ'],
    ['es', 'Squishy Dumpling'],
    ['fr', 'Squishy Ravioli'],
    ['en', 'Dumpling Squishy'],
  ]) {
    await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
    await Promise.all([page.waitForEvent('load'), picker.selectOption(code)]);
    expect(new URL(page.url()).pathname).toBe(
      code === 'en' ? '/' : '/' + code + '/'
    );
    await expect(page).toHaveURL(/\?mode=slow#rarity$/);
    await expect(
      page.getByRole('heading', { name: title, exact: true })
    ).toBeVisible();
    await expect(picker).toHaveValue(code);
  }
  await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
  await Promise.all([page.waitForEvent('load'), picker.selectOption('zh')]);
  await page.goto('/');
  await expect(page).toHaveURL(/\/zh\/$/);
  await expect(page.getByTestId('toy')).toHaveAttribute('data-yaw', '0');
  await page.getByRole('button', { name: '稀有盲盒', exact: true }).click();
  await expect(page.getByTestId('rare-game')).toContainText('免费抽 1 次');
  await page.keyboard.press('Escape');
  await page.getByTestId('advent').click();
  await expect(page.getByRole('dialog')).toContainText('创建礼物日历');
  await page.getByRole('link', { name: '输入日历码' }).click();
  await expect(page).toHaveURL(/\/zh\/code$/);
  await page.getByRole('link', { name: '商店', exact: true }).click();
  await expect(page).toHaveURL(/\/zh\/shop$/);
  await expect(page.getByRole('heading', { name: '黄金饺子' })).toBeVisible();
  await page.getByRole('link', { name: '博客', exact: true }).click();
  await page.getByRole('link', { name: /饺子捏捏乐的三种玩法/ }).click();
  await expect(page.getByRole('article')).toContainText('先捏脸颊');
  await page.waitForLoadState('networkidle');
  await picker.selectOption('ja');
  await expect(page).toHaveURL(/\/ja\/blog\/three-ways-to-squeeze$/);
  await expect(page.getByRole('article')).toContainText('ほっぺを押す');
  await page.getByRole('link', { name: 'ログイン' }).click();
  await expect(page).toHaveURL(/\/ja\/auth\/login$/);
  expect(errors).toEqual([]);
});

test('localized content and metadata are available without JavaScript', async ({
  request,
  baseURL,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [code, copy] of [
    ['zh', '稀有图鉴'],
    ['pt', 'Raridades'],
    ['ja', 'レア図鑑'],
    ['fr', 'Raretés'],
    ['es', 'Rarezas'],
  ]) {
    const res = await request.get('/' + code + '/');
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain(copy);
    expect(html).toContain(
      'rel="canonical" href="' + baseURL + '/' + code + '/"'
    );
    expect(sitemap).toContain('/' + code + '/blog/three-ways-to-squeeze</loc>');
    expect(sitemap).not.toContain('/' + code + '/dashboard');
    const login = await request.get('/' + code + '/auth/login');
    expect(login.headers()['cache-control']).toContain('no-store');
  }
});
