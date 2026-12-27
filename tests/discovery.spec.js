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
  expect(table).toContain('₹1,35,000');
  expect(html).toContain('Daily care');
  expect(html).toContain('Kesha Dhoopanam');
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
    expect(await summary.text()).toContain('| 40 | 106000 | 124000 | 123000 | 135000 |');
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

test('price comparison shows all four room prices per mobile card and a desktop table', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.getByText('Compare all published package prices', { exact: false }).click();
  await expect(page.getByRole('table')).toBeHidden();
  const cards = page.locator('#package-prices .price-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('dd')).toHaveCount(24);
  await expect(cards.last()).toContainText('2 BHK AC₹1,35,000');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const card of await cards.all()) {
    const box = await card.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#packages').scrollIntoViewIfNeeded();
  const picker = await page.locator('.package-picker').boundingBox();
  const summary = await page.locator('.package-summary').boundingBox();
  const comparison = await page.locator('#package-prices').boundingBox();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(cards.first()).toBeHidden();
  expect(Math.abs(picker.y - summary.y)).toBeLessThan(2);
  expect(summary.x).toBeGreaterThan(picker.x + picker.width);
  expect(comparison.y).toBeGreaterThanOrEqual(summary.y + summary.height);
});

test('Malayalam renders shared prices without JavaScript and keeps package links in Malayalam', async ({ browser, request }) => {
  const response = await request.get('/ml.html');
  const html = await response.text();
  expect(html).toContain('<html lang="ml">');
  expect(html).toContain('₹1,35,000');
  expect(html).not.toContain('<!-- PACKAGE_PRICE_CARDS -->');
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  const page = await context.newPage();
  await page.goto(new URL('/ml.html', response.url()).href);
  await expect(page.locator('.price-card dd')).toHaveCount(24);
  await expect(page.locator('.language-switch a')).toHaveAttribute('href', '/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#package-prices summary').click();
  await page.locator('.price-card').last().locator('a').click();
  await expect(page).toHaveURL(/\/ml(?:\.html)?\?stay=40&room=1&ac=0#packages$/);
  await context.close();
});

test('branded error page offers recovery and Netlify preserves a real 404 status', async ({ page, request }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A wrong turn');
  await expect(page.getByRole('link', { name: 'Back to our website' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: /Call us/ })).toHaveAttribute('href', 'tel:+919947013023');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  if (process.env.PLAYWRIGHT_BASE_URL) {
    const response = await request.get('/missing-review-test-page');
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('A wrong turn');
  }
});
