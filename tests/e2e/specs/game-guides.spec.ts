import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('localized FAQs open both guides and play returns to the dumpling', async ({
  page,
}) => {
  for (const prefix of ['', '/zh', '/pt', '/ja', '/es', '/fr']) {
    const game = prefix + '/dumpling-squishy';
    const openGuide = async (slug: string) => {
      const path = prefix + '/blog/' + slug;
      const link = page.locator('details a[href="' + path + '"]');
      await page
        .locator('details')
        .filter({ has: page.locator('a[href="' + path + '"]') })
        .locator('summary')
        .click();
      await link.click();
      await expect(page).toHaveURL(new RegExp(path + '$'));
      await expect(page.getByRole('article')).toBeVisible();
    };
    await page.goto(prefix + '/');
    await openGuide('three-ways-to-squeeze');
    await page.locator('article > a[href="' + game + '"]').click();
    await expect(page).toHaveURL(new RegExp(game + '$'));
    await openGuide('a-calendar-full-of-notes');
    await page.goto(prefix + '/blog/from-screen-to-shelf');
    await expect(
      page.locator('article a[href^="https://funnysquishy.com/products/"]')
    ).toHaveCount(1);
    await expect(
      page.locator('article a[href^="https://funnysquishy.com/blogs/"]')
    ).toHaveCount(1);
  }
});

test('the three public routes have separate search topics and load PVUV without Clarity in development', async ({
  page,
}) => {
  const topics = new Set();
  for (const route of ['/', '/shop', '/dumpling-squishy']) {
    await page.goto(route);
    const keyword = await page
      .locator('head meta[name="keywords"]')
      .getAttribute('content');
    expect(keyword).toBeTruthy();
    expect(await page.title()).toContain(keyword);
    topics.add(keyword);
    await expect(page.locator('#clarity-analytics')).toHaveCount(0);
    await expect(
      page.locator(
        'head script[defer][src="https://www.pvuv.ai/f.js"][data-site="UyXSDk5z"][data-api="https://in.pvuv.ai"]'
      )
    ).toHaveCount(1);
  }
  expect(topics.size).toBe(3);
});
