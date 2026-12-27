import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

test('answer content and complete pricing are present in server HTML without JavaScript', async ({ request }) => {
  const response = await request.get('/');
  const html = await response.text();
  expect(html).toContain('What is Ayshu’z?');
  expect(html).not.toContain('<!-- PACKAGE_PRICE_ROWS -->');
  const table = html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
  expect([...table.matchAll(/<td>/g)]).toHaveLength(24);
  expect(table).toContain('₹39,990');
  expect(table).toContain('₹1,35,500');
  if (process.env.PLAYWRIGHT_BASE_URL) {
    const origin = new URL(process.env.PLAYWRIGHT_BASE_URL).origin;
    expect(html).toContain(`rel="canonical" href="${origin}/"`);
    expect(html).toContain('content="index, follow, max-image-preview:large"');
    const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    const hash = createHash('sha256').update(schema).digest('base64');
    expect(response.headers()['content-security-policy']).toContain(`'sha256-${hash}'`);
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
    const sitemap = await request.get('/sitemap.xml');
    expect(await sitemap.text()).toContain(`<loc>${origin}/</loc>`);
    const summary = await request.get('/llms.txt');
    expect(await summary.text()).toContain('| 40 | 106000 | 124000 | 123000 | 135500 |');
  }
});

test('structured business data uses confirmed location and FAQ answers match visible content', async ({ page }) => {
  await page.goto('/');
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const business = data['@graph'].find(item => item['@type'] === 'HealthAndBeautyBusiness');
  expect(business.hasMap).toBe('https://maps.app.goo.gl/gJeACwYJEeoEoJcL7');
  expect(business.geo).toMatchObject({ latitude: 11.4494375, longitude: 75.9150625 });
  const offers = business.hasOfferCatalog.itemListElement;
  expect(offers).toHaveLength(24);
  const tablePrices = await page.locator('#package-prices td').allTextContents();
  expect(offers.map(offer => `₹${offer.price.toLocaleString('en-IN')}`)).toEqual(tablePrices);
  const faq = data['@graph'].find(item => item['@type'] === 'FAQPage');
  const visibleAnswers = await page.locator('.faq-list details p').allTextContents();
  expect(faq.mainEntity.map(item => item.acceptedAnswer.text)).toEqual(visibleAnswers);
  expect(business).not.toHaveProperty('aggregateRating');
  expect(business).not.toHaveProperty('openingHours');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
});

test('comparison table stays below the selector and scrolls on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.getByText('Compare all published package prices', { exact: false }).click();
  await expect(page.getByRole('table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('.table-scroll').evaluate(element => getComputedStyle(element).overflowX)).toBe('auto');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#packages').scrollIntoViewIfNeeded();
  const picker = await page.locator('.package-picker').boundingBox();
  const summary = await page.locator('.package-summary').boundingBox();
  const comparison = await page.locator('#package-prices').boundingBox();
  expect(Math.abs(picker.y - summary.y)).toBeLessThan(2);
  expect(summary.x).toBeGreaterThan(picker.x + picker.width);
  expect(comparison.y).toBeGreaterThanOrEqual(summary.y + summary.height);
});
