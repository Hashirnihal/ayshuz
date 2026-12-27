import { test, expect } from '@playwright/test';

test('all published package prices and enquiry links match the supplied posters', async ({ page }) => {
  await page.goto('/');
  const prices = {
    7: [24999, 27500, 28999, 31500],
    10: [31999, 34999, 35999, 39990],
    14: [40000, 44999, 43000, 48499],
    21: [53999, 58999, 57999, 63999],
    28: [73000, 83000, 81999, 90000],
    40: [106000, 124000, 123000, 135500],
  };
  for (const [days, values] of Object.entries(prices)) {
    await page.locator(`input[name="duration"][value="${days}"]`).check();
    for (let index = 0; index < 4; index++) {
      await page.locator(`input[name="room"][value="${index < 2 ? 0 : 2}"]`).check();
      await page.locator('#air-conditioning').setChecked(index % 2 === 1);
      const price = `₹${values[index].toLocaleString('en-IN')}`;
      await expect(page.locator('#package-price')).toHaveText(price);
      const href = await page.locator('#package-enquiry').getAttribute('href');
      const message = new URL(href).searchParams.get('text');
      expect(message).toContain(`${days}-day`);
      expect(message).toContain(price);
      expect(message).toContain(`${index < 2 ? 1 : 2} BHK, ${index % 2 ? 'AC' : 'Non-AC'}`);
    }
    await page.locator('#package-details').click();
    await expect(page.locator('#poster-dialog')).toBeVisible();
    await expect(page.locator('#poster-image')).toHaveAttribute('src', `/images/package-${days}.webp`);
    await page.keyboard.press('Escape');
    await expect(page.locator('#poster-dialog')).not.toBeVisible();
  }
});

test('mobile navigation, FAQ and privacy dialog are keyboard accessible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.locator('#navigation').getByRole('link', { name: 'Packages', exact: true }).click();
  await expect(page.locator('#navigation')).not.toBeVisible();
  await expect(page).toHaveURL(/#packages$/);
  await page.getByText('Can a family member stay with me?', { exact: false }).click();
  await expect(page.getByText('Our published residential packages include food', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Privacy & website information' }).click();
  await expect(page.locator('#privacy-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#privacy-dialog')).not.toBeVisible();
});

test('enquiry opens an encoded, reviewable WhatsApp message without submitting patient data', async ({ page }) => {
  await page.goto('/');
  let outgoing;
  await page.route('https://wa.me/**', async route => {
    outgoing = route.request().url();
    await route.fulfill({ status: 200, contentType: 'text/html', body: 'WhatsApp navigation intercepted for test' });
  });
  await page.locator('#enquiry-name').fill('A & B');
  await page.locator('#enquiry-interest').selectOption('outpatient postnatal care');
  await page.getByRole('button', { name: 'Continue on WhatsApp' }).click();
  await expect.poll(() => outgoing).toBeTruthy();
  const url = new URL(outgoing);
  expect(url.pathname).toBe('/919947013023');
  expect(url.searchParams.get('text')).toContain('my name is A & B');
  expect(url.searchParams.get('text')).toContain('outpatient postnatal care');
  expect(url.searchParams.size).toBe(1);
});

test('responsive layouts have no horizontal overflow, missing assets, or runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    for (const image of await page.locator('img[src]').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(element => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('reduced motion removes decorative movement and keeps content visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.locator('.floating-note').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  expect(await page.locator('.care-card').first().evaluate(element => getComputedStyle(element).opacity)).toBe('1');
});
