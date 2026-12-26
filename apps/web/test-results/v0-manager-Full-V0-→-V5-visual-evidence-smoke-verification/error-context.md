# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v0-manager.spec.ts >> Full V0 → V5 visual evidence & smoke verification
- Location: e2e/v0-manager.spec.ts:13:1

# Error details

```
TimeoutError: page.waitForSelector: Timeout 20000ms exceeded.
Call log:
  - waiting for locator('#username') to be visible

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e7]:
    - img "MovieRecord"
    - img "MovieRecord" [ref=e8]
  - generic [ref=e40]:
    - heading "MovieRecord Manager" [level=1] [ref=e41]
    - paragraph [ref=e42]: Sign in with your MovieRecord account to continue.
  - alert [ref=e43]:
    - generic [ref=e44]: The request could not be completed.
  - button " Sign in" [active] [ref=e48] [cursor=pointer]:
    - generic [ref=e49]: 
    - generic [ref=e50]: Sign in
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import fs from 'node:fs';
  3   | import path from 'node:path';
  4   | 
  5   | const EVIDENCES_DIR = path.resolve(process.cwd(), '../../evidences/screenshots');
  6   | 
  7   | test.beforeAll(() => {
  8   |   for (const v of ['v0', 'v1', 'v2', 'v3', 'v4', 'v5']) {
  9   |     fs.mkdirSync(path.join(EVIDENCES_DIR, v), { recursive: true });
  10  |   }
  11  | });
  12  | 
  13  | test('Full V0 → V5 visual evidence & smoke verification', async ({ page }) => {
  14  |   const consoleErrors: string[] = [];
  15  |   const pageErrors: string[] = [];
  16  | 
  17  |   page.on('console', (msg) => {
  18  |     if (msg.type() === 'error') {
  19  |       consoleErrors.push(msg.text());
  20  |     }
  21  |   });
  22  |   page.on('pageerror', (err) => {
  23  |     pageErrors.push(err.message);
  24  |   });
  25  | 
  26  |   // --- V0: Login & Keycloak ---
  27  |   await page.goto('/manager/');
  28  |   await page.waitForSelector('mr-login, mr-shell', { timeout: 20_000 });
  29  |   expect(await page.locator('text=Invalid PrimeUI License').count()).toBe(0);
  30  | 
  31  |   if (await page.locator('mr-login').isVisible()) {
  32  |     await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/01-login.png'), fullPage: true });
  33  |     await page.locator('mr-login p-button button, mr-login button').first().click();
  34  | 
> 35  |     await page.waitForSelector('#username', { timeout: 20_000 });
      |                ^ TimeoutError: page.waitForSelector: Timeout 20000ms exceeded.
  36  |     await page.screenshot({
  37  |       path: path.join(EVIDENCES_DIR, 'v0/02-keycloak-login.png'),
  38  |       fullPage: true,
  39  |     });
  40  |     await page.fill('#username', 'admin');
  41  |     await page.fill('#password', 'admin');
  42  |     await page.click('#kc-login');
  43  |   }
  44  | 
  45  |   // --- V0: Home & Avatar Popover ---
  46  |   await page.waitForSelector('mr-shell', { timeout: 20_000 });
  47  |   await page.waitForTimeout(500);
  48  |   expect(await page.locator('text=Invalid PrimeUI License').count()).toBe(0);
  49  |   await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/03-home.png'), fullPage: true });
  50  | 
  51  |   await page.locator('.mr-avatar-trigger').click();
  52  |   await page.waitForSelector('.p-popover', { timeout: 5_000 });
  53  |   await page.waitForTimeout(200);
  54  |   await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/04-home-popover.png') });
  55  |   await page.keyboard.press('Escape');
  56  | 
  57  |   // --- V0: Profile -> Appearance (Theme p-select + light-atelier + compact + persistence) ---
  58  |   await page.goto('/manager/profile');
  59  |   await page.waitForSelector('mr-profile', { timeout: 10_000 });
  60  |   await page.getByRole('tab').nth(1).click();
  61  |   await page.waitForSelector('#pref-theme-select', { timeout: 5_000 });
  62  |   await page.locator('#pref-theme-select').click();
  63  |   await page.getByRole('option', { name: /Light Atelier/i }).waitFor({ timeout: 5_000 });
  64  |   await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/05-profile-theme-select.png') });
  65  | 
  66  |   await page.getByRole('option', { name: /Light Atelier/i }).click();
  67  |   await page.waitForTimeout(300);
  68  |   await page.locator('#pref-density-select').click();
  69  |   await page.getByRole('option', { name: /^Compact$/i }).click();
  70  |   await page.waitForTimeout(400);
  71  |   await page.screenshot({
  72  |     path: path.join(EVIDENCES_DIR, 'v0/06-profile-light-atelier.png'),
  73  |     fullPage: true,
  74  |   });
  75  | 
  76  |   await page.reload();
  77  |   await page.waitForSelector('mr-shell', { timeout: 15_000 });
  78  |   const themeAfterReload = await page.evaluate(() => document.documentElement.dataset['theme']);
  79  |   expect(themeAfterReload).toBe('light-atelier');
  80  | 
  81  |   // Restore dark / standard
  82  |   await page.goto('/manager/profile');
  83  |   await page.getByRole('tab').nth(1).click();
  84  |   await page.locator('#pref-theme-select').click();
  85  |   await page.getByRole('option', { name: /^Dark$/i }).click();
  86  |   await page.waitForTimeout(200);
  87  |   await page.locator('#pref-density-select').click();
  88  |   await page.getByRole('option', { name: /^Standard$/i }).click();
  89  |   await page.waitForTimeout(200);
  90  | 
  91  |   // --- V0: Users ---
  92  |   await page.goto('/manager/users');
  93  |   await page.waitForSelector('mr-users p-table', { timeout: 10_000 });
  94  |   await page.waitForTimeout(400);
  95  |   await page.screenshot({ path: path.join(EVIDENCES_DIR, 'v0/07-users-table.png'), fullPage: true });
  96  | 
  97  |   // --- V0: Design System (3 tabs) ---
  98  |   await page.goto('/manager/design-system');
  99  |   await page.waitForSelector('mr-design-system', { timeout: 10_000 });
  100 |   await page.waitForTimeout(300);
  101 |   await page.screenshot({
  102 |     path: path.join(EVIDENCES_DIR, 'v0/08-design-system-themes.png'),
  103 |     fullPage: true,
  104 |   });
  105 | 
  106 |   await page.getByRole('tab').nth(1).click();
  107 |   await page.waitForTimeout(300);
  108 |   await page.screenshot({
  109 |     path: path.join(EVIDENCES_DIR, 'v0/09-design-system-brand.png'),
  110 |     fullPage: true,
  111 |   });
  112 | 
  113 |   await page.getByRole('tab').nth(2).click();
  114 |   await page.waitForTimeout(300);
  115 |   expect(await page.locator('a[href*="https://primeng.org/"]').count()).toBeGreaterThan(0);
  116 |   await page.screenshot({
  117 |     path: path.join(EVIDENCES_DIR, 'v0/10-design-system-controls.png'),
  118 |     fullPage: true,
  119 |   });
  120 | 
  121 |   // --- V1: Storage Explorer ---
  122 |   await page.goto('/manager/storage');
  123 |   await page.waitForSelector('mr-storage', { timeout: 10_000 });
  124 |   await page.waitForTimeout(400);
  125 |   await page.screenshot({
  126 |     path: path.join(EVIDENCES_DIR, 'v1/storage-explorer.png'),
  127 |     fullPage: true,
  128 |   });
  129 | 
  130 |   // --- V2: Durable Jobs & Normalization ---
  131 |   await page.goto('/manager/jobs');
  132 |   await page.waitForSelector('mr-jobs', { timeout: 10_000 });
  133 |   await page.waitForTimeout(300);
  134 |   await page.locator('mr-jobs p-button', { hasText: 'Quarantine' }).first().click();
  135 |   await page.waitForTimeout(200);
```