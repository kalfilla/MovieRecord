import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const EVIDENCES_DIR = path.resolve(process.cwd(), '../../evidences/screenshots');

test.beforeAll(() => {
  for (const v of ['v0', 'v1', 'v2', 'v3', 'v4', 'v5']) {
    fs.mkdirSync(path.join(EVIDENCES_DIR, v), { recursive: true });
  }
});

test('Full V0 → V5 visual evidence & smoke verification', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      const locUrl = msg.location().url ?? '';
      // Expected standby probe when the optional Local Agent desktop app (127.0.0.1:4820) is offline
      if (locUrl.includes('127.0.0.1:4820') || text.includes('127.0.0.1:4820')) {
        return;
      }
      consoleErrors.push(text);
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  // --- V0: Login & Keycloak ---
  await page.goto('/manager/');
  await page.waitForSelector('mr-login, mr-shell', { timeout: 20_000 });
  expect(await page.locator('text=Invalid PrimeUI License').count()).toBe(0);

  if (await page.locator('mr-login').isVisible()) {
    await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/01-login.png'), fullPage: true });
    await page.locator('mr-login button[pButton]').first().click();

    await page.waitForSelector('#username', { timeout: 20_000 });
    await page.screenshot({
      path: path.join(EVIDENCES_DIR, 'v0/02-keycloak-login.png'),
      fullPage: true,
    });
    await page.fill('#username', 'admin');
    await page.fill('#password', 'admin');
    await page.click('#kc-login');
  }

  // --- V0: Home & Avatar Popover ---
  await page.waitForSelector('mr-shell', { timeout: 20_000 });
  await page.waitForTimeout(500);
  expect(await page.locator('text=Invalid PrimeUI License').count()).toBe(0);

  // Verify sidebar has all 5 titled groups in prototype order and Storage (never Sources)
  const sidebarText = (await page.locator('mr-sidebar').innerText()).toLowerCase();
  expect(sidebarText).not.toContain('sources');
  expect(sidebarText).toContain('storage');
  const groupTitles = await page
    .locator(
      'mr-sidebar .mr-nav-group-title, mr-sidebar [class*="group-title"], mr-sidebar .uppercase',
    )
    .allInnerTexts();
  const normalizedGroups = groupTitles.map((g) => g.trim().toLowerCase()).filter(Boolean);
  expect(normalizedGroups.join(' | ')).toContain('operations');
  expect(normalizedGroups.join(' | ')).toContain('activity');
  expect(normalizedGroups.join(' | ')).toContain('profile');
  expect(normalizedGroups.join(' | ')).toContain('administration');
  expect(normalizedGroups.join(' | ')).toContain('design system');

  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/03-home.png'), fullPage: true });

  await page.locator('.mr-avatar-trigger').click();
  await page.waitForSelector('.p-popover', { timeout: 5_000 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/04-home-popover.png') });
  await page.keyboard.press('Escape');

  // --- V0: Profile -> Appearance (Theme p-select + light-atelier + display scale + persistence) ---
  await page.goto('/manager/profile');
  await page.waitForSelector('mr-profile', { timeout: 10_000 });
  await page.getByRole('tab').nth(1).click();
  await page.waitForSelector('#pref-theme-select', { timeout: 5_000 });

  // Verify display scale actually scales root font-size (compact < standard < spacious)
  await page.locator('#pref-density-select').click({ force: true });
  await page.getByRole('option', { name: /^Standard$/i }).click();
  await page.waitForTimeout(250);
  const standardFontPx = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  await page.locator('#pref-density-select').click({ force: true });
  await page.getByRole('option', { name: /^Compact$/i }).click();
  await page.waitForTimeout(250);
  const compactFontPx = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  await page.locator('#pref-density-select').click({ force: true });
  await page.getByRole('option', { name: /^Spacious$/i }).click();
  await page.waitForTimeout(250);
  const spaciousFontPx = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  expect(compactFontPx, 'compact font should be smaller than standard').toBeLessThan(
    standardFontPx,
  );
  expect(spaciousFontPx, 'spacious font should be larger than standard').toBeGreaterThan(
    standardFontPx,
  );

  // Switch theme to Light Atelier + Compact and verify reload persistence
  await page.locator('#pref-theme-select').click({ force: true });
  await page.getByRole('option', { name: /Light Atelier/i }).waitFor({ timeout: 5_000 });
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/05-profile-theme-select.png') });

  await page.getByRole('option', { name: /Light Atelier/i }).click();
  await page.waitForTimeout(300);
  await page.locator('#pref-density-select').click({ force: true });
  await page.getByRole('option', { name: /^Compact$/i }).click();
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/06-profile-light-atelier.png'),
    fullPage: true,
  });

  await page.reload();
  await page.waitForSelector('mr-shell', { timeout: 15_000 });
  const themeAfterReload = await page.evaluate(() => document.documentElement.dataset['theme']);
  expect(themeAfterReload).toBe('light-atelier');

  // Restore dark / standard
  await page.goto('/manager/profile');
  await page.getByRole('tab').nth(1).click();
  await page.waitForSelector('#pref-theme-select', { timeout: 5_000 });
  await page.locator('#pref-theme-select').click({ force: true });
  await page.getByRole('option', { name: /^Dark$/i }).click();
  await page.waitForTimeout(200);
  await page.locator('#pref-density-select').click({ force: true });
  await page.getByRole('option', { name: /^Standard$/i }).click();
  await page.waitForTimeout(200);

  // --- V0: Users (assert p-table header contrast) ---
  await page.goto('/manager/users');
  await page.waitForSelector('mr-users p-table thead th', { timeout: 10_000 });
  await page.waitForTimeout(400);
  const tableContrast = await page.evaluate(() => {
    const th = document.querySelector('mr-users p-table thead th');
    const td = document.querySelector('mr-users p-table tbody td');
    if (!th || !td) return { thBg: '', tdBg: '' };
    return {
      thBg: getComputedStyle(th).backgroundColor,
      tdBg: getComputedStyle(td).backgroundColor,
    };
  });
  expect(tableContrast.thBg).not.toBe('');
  expect(tableContrast.thBg).not.toBe(tableContrast.tdBg);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/07-users-table.png'),
    fullPage: true,
  });

  // --- V0: Design System (3 tabs) ---
  await page.goto('/manager/design-system');
  await page.waitForSelector('mr-design-system', { timeout: 10_000 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/08-design-system-themes.png'),
    fullPage: true,
  });

  await page.locator('mr-design-system button[pButton]', { hasText: 'Nordic Paper' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/11-theme-nordic-paper.png'),
    fullPage: true,
  });

  await page.locator('mr-design-system button[pButton]', { hasText: 'Swiss Grid' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/12-theme-swiss-grid.png'),
    fullPage: true,
  });

  await page.locator('mr-design-system button[pButton]', { hasText: 'Slate Dusk' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/13-theme-slate-dusk.png'),
    fullPage: true,
  });

  await page.locator('mr-design-system button[pButton]', { hasText: /^Dark$/ }).click();
  await page.waitForTimeout(200);

  await page.getByRole('tab').nth(1).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/09-design-system-brand.png'),
    fullPage: true,
  });

  await page.getByRole('tab').nth(2).click();
  await page.waitForTimeout(300);
  expect(await page.locator('a[href*="https://primeng.org/"]').count()).toBeGreaterThan(0);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/10-design-system-controls.png'),
    fullPage: true,
  });

  // --- V0: Theme Editor ---
  await page.goto('/manager/theme-editor');
  await page.waitForSelector('mr-theme-editor', { timeout: 10_000 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/14-theme-editor.png'),
    fullPage: true,
  });

  // --- V1: Storage Hub (Explorer, Units & Moves, Local Agents) ---
  await page.goto('/manager/storage');
  await page.waitForSelector('mr-storage', { timeout: 10_000 });
  await page.waitForTimeout(500);
  const storageBody = await page.locator('mr-storage').innerText();
  expect(storageBody).not.toMatch(/invalid JSON/i);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v1/storage-explorer.png'),
    fullPage: true,
  });

  await page.getByRole('tab', { name: /Units/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v1/storage-units.png'),
    fullPage: true,
  });

  await page.getByRole('tab', { name: /Agents/i }).click();
  await page.waitForTimeout(300);
  await page.locator('mr-storage button[pButton]', { hasText: 'Send Heartbeat' }).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v1/storage-agents.png'),
    fullPage: true,
  });

  // --- V2: Durable Jobs & Normalization ---
  await page.locator('a[href="/manager/jobs"]').first().click();
  await page.waitForSelector('mr-jobs', { timeout: 10_000 });
  await page.waitForTimeout(400);
  const qBtn = page
    .locator('mr-jobs button[pButton]:not([disabled])', { hasText: 'Quarantine' })
    .first();
  if ((await qBtn.count()) > 0) {
    await qBtn.click();
    await page.waitForTimeout(300);
  }
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v2/jobs-and-normalization.png'),
    fullPage: true,
  });

  // --- V3: Masters & Dynamic Libraries ---
  await page.locator('a[href="/manager/masters"]').first().click();
  await page.waitForSelector('mr-masters', { timeout: 10_000 });
  await expect(
    page.getByRole('tab', { name: /Access Groups|Grupos de acceso|Grups d'accés/i }),
  ).toBeVisible();
  await page.getByRole('tab', { name: /Consoles|Consolas/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v3/masters.png'), fullPage: true });

  await page.locator('a[href="/manager/libraries"]').first().click();
  await page.waitForSelector('mr-libraries', { timeout: 10_000 });
  await page.waitForTimeout(300);
  const approveBtn = page.locator('mr-libraries button:not([disabled]) .pi-check').first();
  if ((await approveBtn.count()) > 0) {
    await approveBtn.click();
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v3/libraries.png'), fullPage: true });

  // --- V4: 3-Tier Collections & Viewer Profiles ---
  await page.locator('a[href="/manager/collections"]').first().click();
  await page.waitForSelector('mr-collections', { timeout: 10_000 });
  await page.waitForTimeout(300);
  await page.locator('mr-collections button[pButton]', { hasText: 'Publish Rev' }).first().click();
  await page.waitForTimeout(300);
  await expect(page.locator('mr-collections')).toContainText(/Rev #\d+/);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v4/collections.png'), fullPage: true });

  await page.locator('a[href="/manager/viewer-profiles"]').first().click();
  await page.waitForSelector('mr-viewer-profiles', { timeout: 10_000 });
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v4/viewer-profiles.png'),
    fullPage: true,
  });

  // --- V5: Extensible Online Viewer & Stack Health ---
  await page.locator('a[href="/manager/viewer"]').first().click();
  await page.waitForSelector('mr-viewer', { timeout: 10_000 });
  const videoCard = page.locator('mr-viewer p-card', { hasText: /Video|MP4/i }).first();
  if ((await videoCard.count()) > 0) {
    await videoCard.locator('button').click();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(EVIDENCES_DIR, 'v5/viewer-video.png'),
      fullPage: true,
    });
  }

  await page.locator('mr-viewer p-card', { hasText: 'Markdown' }).locator('button').click();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v5/viewer-md.png'), fullPage: true });

  await page.locator('a[href="/manager/system-health"]').first().click();
  await page.waitForSelector('mr-system-health', { timeout: 10_000 });
  await page.waitForTimeout(400);
  expect(await page.locator('mr-system-health svg').count()).toBeGreaterThanOrEqual(4);
  const healthCardStyle = await page.evaluate(() => {
    const card = document.querySelector('mr-system-health p-card, mr-system-health .mr-hlth-card');
    if (!card) return { borderWidth: '0px', bg: '', bodyBg: '' };
    const cs = getComputedStyle(card);
    return {
      borderWidth: cs.borderTopWidth,
      bg: cs.backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  });
  expect(parseFloat(healthCardStyle.borderWidth)).toBeGreaterThanOrEqual(1);
  expect(healthCardStyle.bg).not.toBe(healthCardStyle.bodyBg);
  await page.locator('mr-system-health button[pButton]', { hasText: '24h' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v5/system-health.png'),
    fullPage: true,
  });

  expect(pageErrors, `Page errors: ${pageErrors.join('\n')}`).toEqual([]);
  expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
});
