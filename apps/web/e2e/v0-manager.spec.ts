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
      consoleErrors.push(msg.text());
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
    await page.locator('mr-login p-button button, mr-login button').first().click();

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
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/03-home.png'), fullPage: true });

  await page.locator('.mr-avatar-trigger').click();
  await page.waitForSelector('.p-popover', { timeout: 5_000 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/04-home-popover.png') });
  await page.keyboard.press('Escape');

  // --- V0: Profile -> Appearance (Theme p-select + light-atelier + compact + persistence) ---
  await page.goto('/manager/profile');
  await page.waitForSelector('mr-profile', { timeout: 10_000 });
  await page.getByRole('tab').nth(1).click();
  await page.waitForSelector('#pref-theme-select', { timeout: 5_000 });
  await page.locator('#pref-theme-select').click();
  await page.getByRole('option', { name: /Light Atelier/i }).waitFor({ timeout: 5_000 });
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/05-profile-theme-select.png') });

  await page.getByRole('option', { name: /Light Atelier/i }).click();
  await page.waitForTimeout(300);
  await page.locator('#pref-density-select').click();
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
  await page.locator('#pref-theme-select').click();
  await page.getByRole('option', { name: /^Dark$/i }).click();
  await page.waitForTimeout(200);
  await page.locator('#pref-density-select').click();
  await page.getByRole('option', { name: /^Standard$/i }).click();
  await page.waitForTimeout(200);

  // --- V0: Users ---
  await page.goto('/manager/users');
  await page.waitForSelector('mr-users p-table', { timeout: 10_000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/07-users-table.png'), fullPage: true });

  // --- V0: Design System (3 tabs) ---
  await page.goto('/manager/design-system');
  await page.waitForSelector('mr-design-system', { timeout: 10_000 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v0/08-design-system-themes.png'),
    fullPage: true,
  });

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

  // --- V1: Storage Explorer ---
  await page.goto('/manager/storage');
  await page.waitForSelector('mr-storage', { timeout: 10_000 });
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v1/storage-explorer.png'),
    fullPage: true,
  });

  // --- V2: Durable Jobs & Normalization ---
  await page.goto('/manager/jobs');
  await page.waitForSelector('mr-jobs', { timeout: 10_000 });
  await page.waitForTimeout(300);
  await page.locator('mr-jobs p-button', { hasText: 'Quarantine' }).first().click();
  await page.waitForTimeout(200);
  await expect(page.locator('mr-jobs')).toContainText('QUARANTINE');
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v2/jobs-and-normalization.png'),
    fullPage: true,
  });

  // --- V3: Masters & Dynamic Libraries ---
  await page.goto('/manager/masters');
  await page.waitForSelector('mr-masters', { timeout: 10_000 });
  await page.getByRole('tab', { name: /Consoles/i }).click();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v3/masters.png'), fullPage: true });

  await page.goto('/manager/libraries');
  await page.waitForSelector('mr-libraries', { timeout: 10_000 });
  await page.locator('mr-libraries button .pi-check').first().click();
  await page.waitForTimeout(250);
  await expect(page.locator('mr-libraries')).toContainText('APPROVED');
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v3/libraries.png'), fullPage: true });

  // --- V4: 3-Tier Collections & Viewer Profiles ---
  await page.goto('/manager/collections');
  await page.waitForSelector('mr-collections', { timeout: 10_000 });
  await page.locator('mr-collections p-button', { hasText: 'Publish Rev' }).first().click();
  await page.waitForTimeout(250);
  await expect(page.locator('mr-collections')).toContainText('Rev #15');
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v4/collections.png'), fullPage: true });

  await page.goto('/manager/viewer-profiles');
  await page.waitForSelector('mr-viewer-profiles', { timeout: 10_000 });
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v4/viewer-profiles.png'),
    fullPage: true,
  });

  // --- V5: Extensible Online Viewer & Stack Health ---
  await page.goto('/manager/viewer');
  await page.waitForSelector('mr-viewer', { timeout: 10_000 });
  await page.locator('mr-viewer p-card', { hasText: 'Markdown' }).locator('button').click();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v5/viewer-md.png'), fullPage: true });

  await page.locator('mr-viewer p-card', { hasText: 'Homebrew' }).locator('button').click();
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v5/viewer-nostalgist.png'),
    fullPage: true,
  });

  await page.goto('/manager/system-health');
  await page.waitForSelector('mr-system-health', { timeout: 10_000 });
  await page.locator('mr-system-health p-button', { hasText: '24h' }).click();
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(EVIDENCES_DIR, 'v5/system-health.png'),
    fullPage: true,
  });

  expect(pageErrors, `Page errors: ${pageErrors.join('\n')}`).toEqual([]);
  expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
});
