import { test, expect } from '@playwright/test';

test('Malayalam uses the English visual components at desktop and mobile widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const components = ['.header', '.hero', '.hero-art', '.care-grid', '.package-layout', '.space-section', '.day-card', '.faq-section', '.contact-layout', '.footer-top'];
  for (const width of [320, 390, 500, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const english = await page.locator(components.join(',')).evaluateAll(elements => elements.map(element => ({
      className: element.className,
      display: getComputedStyle(element).display,
      columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
    })));
    await page.goto('/ml.html');
    const malayalam = await page.locator(components.join(',')).evaluateAll(elements => elements.map(element => ({
      className: element.className,
      display: getComputedStyle(element).display,
      columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
    })));
    expect(malayalam).toEqual(english);
    await expect(page.locator('.mother-portrait')).toBeInViewport();
    for (const image of await page.locator('img[src]').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(element => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const element of await page.locator('.hero h1, .package-picker, .package-summary, .enquiry-form').all()) {
      const box = await element.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    }
  }
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/ml.html');
  const cta = await page.locator('.hero-actions .button').boundingBox();
  const bar = await page.locator('.mobile-contact').boundingBox();
  expect(cta.y + cta.height).toBeLessThan(bar.y);
  expect(errors).toEqual([]);
});

test('switching languages preserves the package and Malayalam has functional controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#packages');
  await page.locator('input[name="duration"][value="40"]').check();
  await page.locator('input[name="room"][value="2"]').check();
  await page.locator('#air-conditioning').check();
  await page.locator('.language-switch a').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ml');
  await expect(page.locator('#package-price')).toHaveText('₹1,35,000');
  await expect(page.locator('#selected-room')).toHaveText('2 BHK · AC മുറി');
  await expect(page.locator('#selection-feedback')).toContainText('40 ദിവസം');
  await page.locator('#package-details').click();
  await expect(page.locator('#poster-dialog')).toBeVisible();
  await expect(page.locator('#poster-schedule li')).toHaveCount(24);
  await expect(page.locator('#poster-enquiry')).toBeInViewport();
  await page.keyboard.press('Escape');
  await page.locator('.menu-toggle').click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.locator('#navigation a[href="#questions"]').click();
  await expect(page.locator('#navigation')).toBeHidden();
  await page.locator('.faq-list summary').first().click();
  await expect(page.locator('.faq-list details').first().locator('p')).toBeVisible();
  await page.locator('#privacy-button').click();
  await expect(page.locator('#privacy-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('input[name="duration"][value="7"]').check();
  await page.locator('.language-switch a').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#package-price')).toHaveText('₹31,500');
  await expect(page.locator('#selected-room')).toHaveText('2 BHK · AC accommodation');
});

test('Malayalam enquiries and share links retain choices without leaking the name', async ({ page }) => {
  await page.goto('/ml.html?stay=28&room=2&ac=1#packages');
  await page.locator('#enquiry-name').fill('Example');
  await page.locator('#enquiry-interest').selectOption('a 40-day postnatal stay');
  await expect(page.locator('#enquiry-selection')).toContainText('40 ദിവസം · 2 BHK · AC · ₹1,35,000');
  const share = new URL(await page.locator('#stay-link').inputValue());
  expect(share.pathname).toMatch(/^\/ml(?:\.html)?$/);
  expect([...share.searchParams.keys()]).toEqual(['stay', 'room', 'ac']);
  let message;
  await page.route('https://wa.me/**', async route => {
    message = new URL(route.request().url()).searchParams.get('text');
    await route.fulfill({ contentType: 'text/html', body: 'Message intercepted for test' });
  });
  await page.locator('#enquiry-form button[type="submit"]').click();
  await expect.poll(() => message).toContain('40-day postnatal stay');
  expect(message).toContain('2 BHK, AC');
  expect(message).toContain('₹1,35,000');
});

test('all Malayalam package highlights and readable schedules stay translated', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ml.html#packages');
  for (const [days, count] of [[7, 18], [10, 20], [14, 24], [21, 24], [28, 24], [40, 24]]) {
    const schedule = page.locator(`#schedule-${days}`);
    await expect(schedule.locator('summary')).toContainText(`${days} ദിവസത്തെ പരിചരണ പട്ടിക`);
    expect(await schedule.textContent()).not.toMatch(/[a-z]/i);
    await expect(schedule.locator('.schedule-groups li')).toHaveCount(count);
    await expect(schedule.locator('.schedule-groups')).toContainText('ഒന്നിടവിട്ട ദിവസങ്ങളിൽ');
    await page.locator(`input[name="duration"][value="${days}"]`).check();
    await expect(page.locator('#package-highlights')).toContainText(`${days} ദിവസത്തെ പട്ടികയിൽ`);
    expect(await page.locator('#package-highlights').textContent()).not.toMatch(/[a-z]/i);
    await page.locator('#package-details').click();
    await expect(page.locator('#poster-title')).toHaveText(`${days} ദിവസത്തെ പ്രസവാനന്തര പാക്കേജ്`);
    await expect(page.locator('#poster-schedule li')).toHaveCount(count);
    expect(await page.locator('#poster-schedule').textContent()).toBe(await schedule.locator('.schedule-groups').textContent());
    await expect(page.locator('#poster-summary')).toContainText('അമ്മയ്ക്കുള്ള പരിചരണം');
    await expect(page.locator('#poster-enquiry')).toBeInViewport();
    expect(await page.locator('.poster-content').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
  }
});

test('Google review links identify their reviewers in both languages', async ({ page }) => {
  for (const path of ['/', '/ml.html']) {
    await page.goto(path);
    for (const name of ['Fathima Hanna', 'misna jebin', 'Fathima Kunjol', 'Syama k']) {
      await expect(page.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', /^https:\/\/maps\.app\.goo\.gl\//);
    }
  }
});
