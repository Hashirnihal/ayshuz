import { test, expect } from '@playwright/test';

test('all published package prices and enquiry links match the supplied posters', async ({ page }) => {
  await page.goto('/');
  const prices = {
    7: [24999, 27500, 28999, 31500],
    10: [31999, 34999, 35999, 39990],
    14: [40000, 44999, 43000, 48499],
    21: [53999, 58999, 57999, 63999],
    28: [73000, 83000, 81999, 90000],
    40: [106000, 124000, 123000, 135000],
  };
  for (const [days, values] of Object.entries(prices)) {
    await page.locator(`input[name="duration"][value="${days}"]`).check();
    for (let index = 0; index < 4; index++) {
      await page.locator(`input[name="room"][value="${index < 2 ? 0 : 2}"]`).check();
      await page.locator('#air-conditioning').setChecked(index % 2 === 1);
      const price = `₹${values[index].toLocaleString('en-IN')}`;
      await expect(page.locator('#package-price')).toHaveText(price);
      await expect(page.locator('.duration-price')).toHaveText(Object.values(prices).map(options => `₹${options[index].toLocaleString('en-IN')}`));
      await expect(page.locator('#selection-feedback')).toContainText(`${days} days`);
      await expect(page.locator('#selection-feedback')).toContainText(price);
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
  await page.locator('input[name="duration"][value="21"]').check();
  await page.locator('#air-conditioning').check();
  await expect(page.locator('#enquiry-interest')).toHaveValue('outpatient postnatal care');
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
  for (const width of [320, 390, 500, 768, 1024, 1440]) {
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

test('essential copy stays readable and day choices have comfortable touch targets', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const sizes = await page.locator('.hero-detail, .care-card p, .included-note p, .faq-list p, .enquiry-form label').evaluateAll(elements =>
      elements.map(element => parseFloat(getComputedStyle(element).fontSize)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
    const targets = await page.locator('.duration-options label, .room-options label, #air-conditioning').evaluateAll(elements =>
      elements.map(element => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height })));
    for (const target of targets) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('mobile hero CTA is reachable before scrolling and navigation remains available', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cta = await page.locator('.hero-actions .button').boundingBox();
  const contactBar = await page.getByRole('navigation', { name: 'Quick contact' }).boundingBox();
  expect(cta.y + cta.height).toBeLessThan(contactBar.y);
  await page.locator('#questions').scrollIntoViewIfNeeded();
  const header = await page.locator('.header').boundingBox();
  expect(header.y).toBe(0);
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#navigation')).toBeHidden();
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => {
    const footer = document.querySelector('.footer-bottom').getBoundingClientRect();
    const bar = document.querySelector('.mobile-contact').getBoundingClientRect();
    return footer.bottom <= (bar.height ? bar.top : innerHeight);
  })).toBe(true);
});

test('poster dialog has a readable summary, zoom link and persistent close control', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('input[name="duration"][value="40"]').check();
  await page.locator('input[name="room"][value="2"]').check();
  await page.locator('#air-conditioning').check();
  await page.locator('#package-details').click();
  const dialog = page.getByRole('dialog', { name: '40-day postnatal wellness package' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#poster-summary')).toContainText('2 BHK · AC · ₹1,35,000');
  await expect(page.locator('#poster-original')).toHaveAttribute('href', '/images/package-40.webp');
  await expect.poll(() => page.locator('#poster-image').evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
  await dialog.evaluate(element => { element.scrollTop = element.scrollHeight; });
  const close = page.getByRole('button', { name: 'Close package details' });
  await expect(close).toBeInViewport();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#package-details')).toBeFocused();
});

test('package enquiry form retains the selected room and cooling preference', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[name="duration"][value="28"]').check();
  await page.locator('input[name="room"][value="2"]').check();
  await page.locator('#air-conditioning').check();
  await expect(page.locator('#enquiry-selection')).toContainText('28-day stay · 2 BHK · AC · ₹90,000');
  await page.locator('#enquiry-interest').selectOption('a 40-day postnatal stay');
  await expect(page.locator('#enquiry-selection')).toContainText('40-day stay · 2 BHK · AC · ₹1,35,000');
  await page.locator('#edit-accommodation').click();
  await expect(page.locator('#accommodation')).toBeFocused();
  await expect(page.locator('input[name="duration"][value="28"]')).toBeChecked();
  let message;
  await page.route('https://wa.me/**', async route => {
    message = new URL(route.request().url()).searchParams.get('text');
    await route.fulfill({ status: 200, contentType: 'text/html', body: 'WhatsApp navigation intercepted for test' });
  });
  await page.getByRole('button', { name: 'Continue on WhatsApp' }).click();
  await expect.poll(() => message).toContain('40-day postnatal stay');
  expect(message).toContain('2 BHK, AC');
  expect(message).toContain('₹1,35,000');
});

test('package links copy only stay preferences and restore the complete choice', async ({ page }) => {
  await page.goto('/?name=Example&campaign=test');
  await page.locator('input[name="duration"][value="40"]').check();
  await page.locator('input[name="room"][value="2"]').check();
  await page.locator('#air-conditioning').check();
  await page.locator('.share-stay summary').click();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async value => { window.copiedPackageLink = value; },
    } });
  });
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.locator('#share-status')).toContainText('Package link copied');
  const shared = await page.evaluate(() => window.copiedPackageLink);
  const url = new URL(shared);
  expect([...url.searchParams.entries()]).toEqual([['stay', '40'], ['room', '2'], ['ac', '1']]);
  expect(url.hash).toBe('#packages');
  await page.goto(shared);
  await expect(page.locator('#package-price')).toHaveText('₹1,35,000');
  await expect(page.locator('#selected-room')).toHaveText('2 BHK · AC accommodation');
  await expect(page.locator('#enquiry-selection')).toContainText('40-day stay · 2 BHK · AC · ₹1,35,000');
  await expect(page.locator('#shared-stay-notice')).toContainText('A shared choice');
  await page.locator('input[name="duration"][value="7"]').check();
  await expect(page.locator('#stay-link')).toHaveValue(/stay=7&room=2&ac=1#packages$/);
});

test('invalid or incomplete shared choices explicitly explain the default selection', async ({ page }) => {
  for (const query of ['stay=10', 'stay=999&room=1&ac=0', 'stay=7&room=3&ac=1', 'stay=7&room=1&ac=2', 'stay=7&stay=40&room=1&ac=0']) {
    await page.goto(`/?${query}#packages`);
    await expect(page.locator('#shared-stay-notice')).toContainText('incomplete or unavailable');
    await expect(page.locator('#selection-feedback')).toHaveText('14 days · 1 BHK · Non-AC · ₹40,000');
  }
});

test('denied clipboard access provides a selectable link and clear recovery instructions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.locator('.share-stay summary').click();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new DOMException('Permission denied', 'NotAllowedError'); },
    } });
  });
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.locator('#share-status')).toContainText('Automatic copying is unavailable');
  await expect(page.locator('#stay-link')).toBeFocused();
  expect(await page.locator('#stay-link').evaluate(input => input.selectionEnd - input.selectionStart)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#enquiry-interest').selectOption('outpatient postnatal care');
  await expect(page.locator('#edit-accommodation')).toBeHidden();
  await expect(page.locator('#enquiry-selection')).toContainText('Outpatient postnatal care');
  await expect(page.locator('#enquiry-selection')).not.toContainText('BHK');
});

  test('quick WhatsApp reflects residential choices and outpatient or wellness interest', async ({ page }) => {
    await page.setViewportSize({ width: 500, height: 900 });
    await page.goto('/');
    await page.locator('input[name="duration"][value="40"]').check();
    await page.locator('input[name="room"][value="2"]').check();
    await page.locator('#air-conditioning').check();
    const message = async () => new URL(await page.locator('#quick-whatsapp').getAttribute('href')).searchParams.get('text');
    expect(await message()).toContain('40-day postnatal package');
    expect(await message()).toContain('2 BHK, AC');
    expect(await message()).toContain('₹1,35,000');
    await page.locator('[data-poster="outpatient"]').click();
    await expect(page.locator('#poster-title')).toHaveText('Outpatient postnatal care');
    expect(await message()).toContain('outpatient postnatal care');
    expect(await message()).not.toContain('BHK');
    const outgoing = new URL(await page.locator('#poster-enquiry').getAttribute('href')).searchParams.get('text');
    expect(outgoing).not.toContain('Malayalam poster');
    await page.keyboard.press('Escape');
    await page.locator('[data-poster="wellness"]').click();
    expect(await message()).toContain('one-day rejuvenation');
    await page.keyboard.press('Escape');
    await page.locator('input[name="duration"][value="28"]').check();
    expect(await message()).toContain('28-day postnatal package');
    expect(await message()).toContain('₹90,000');
    await expect(page.locator('#enquiry-interest')).toHaveValue('the one-day rejuvenation package');
    await page.locator('#enquiry-interest').selectOption('a 7-day postnatal stay');
    expect(await message()).toContain('7-day postnatal stay');
    expect(await message()).toContain('₹31,500');
  });

  test('floating contact is hidden for the form and poster, and returns outside them', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const bar = page.locator('.mobile-contact');
    await expect(bar).toBeVisible();
    await page.locator('#enquiry-name').focus();
    await expect(bar).toBeHidden();
    await page.locator('#enquiry-interest').selectOption('outpatient postnatal care');
    await page.locator('#enquiry-form button').scrollIntoViewIfNeeded();
    await expect(bar).toBeHidden();
    await page.locator('#packages').scrollIntoViewIfNeeded();
    await expect(bar).toBeVisible();
    await page.locator('#package-details').click();
    await expect(bar).toBeHidden();
    await expect(page.locator('#poster-enquiry')).toBeInViewport();
    await page.locator('.poster-content').evaluate(element => { element.scrollTop = element.scrollHeight; });
    await expect(page.locator('#poster-enquiry')).toBeInViewport();
    await expect(page.locator('#poster-dialog .dialog-close')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(bar).toBeVisible();
  });

  test('all six readable schedules match their poster counts and remain available in the dialog', async ({ page }) => {
    await page.goto('/');
    for (const [days, total, counselling] of [[7, 18, 1], [10, 20, 2], [14, 24, 3], [21, 24, 4], [28, 24, 5], [40, 24, 6]]) {
      await page.locator(`input[name="duration"][value="${days}"]`).check();
      await expect(page.locator('#package-highlights')).toContainText(`${counselling} counselling`);
      const schedule = page.locator(`#schedule-${days} .schedule-groups`);
      await expect(schedule.locator('li')).toHaveCount(total);
      await page.locator('#package-details').click();
      await expect(page.locator('#poster-schedule li')).toHaveCount(total);
      await expect(page.locator('#poster-schedule')).toHaveText(await schedule.textContent());
      await expect(page.locator('#poster-schedule')).toContainText('Alternate days');
      await page.keyboard.press('Escape');
    }
  });

  test('mobile artwork is visible immediately and outpatient text uses the full width at 500px', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 390, 500]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      await expect(page.locator('.mother-portrait')).toBeInViewport();
      const picture = await page.locator('.mother-portrait').boundingBox();
      const bar = await page.locator('.mobile-contact').boundingBox();
      expect(picture.y + picture.height).toBeLessThan(bar.y);
      const text = await page.locator('.outpatient-note > div').boundingBox();
      const link = await page.locator('.outpatient-note .text-link').boundingBox();
      expect(text.width).toBeGreaterThan(width - 60);
      expect(link.y).toBeGreaterThanOrEqual(text.y + text.height);
      expect(Math.abs(link.width - text.width)).toBeLessThan(1);
    }
  });

  test('review links stay external and internal actions do not use outbound arrows', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.review-links a')).toHaveCount(4);
    for (const link of await page.locator('.review-links a').all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\/maps\.app\.goo\.gl\//);
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    for (const action of await page.locator('a[href^="#"], a[href^="tel:"], button:not([type="submit"])').all()) {
      expect(await action.textContent()).not.toContain('↗');
    }
  });
