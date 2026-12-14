import { test, expect } from '@playwright/test';

test('Orders page accessible after auth', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[placeholder="Hamidullo"]', 'Order Tester');
  await page.fill('input[type="email"]', `ord${Date.now()}@example.com`);
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/bots/);

  await page.goto('/orders');
  await expect(page.locator('h1')).toContainText('Buyurtmalar');
});

test('Catalog page accessible', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[placeholder="Hamidullo"]', 'Catalog Tester');
  await page.fill('input[type="email"]', `cat${Date.now()}@example.com`);
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/bots/);

  await page.goto('/catalog');
  await expect(page.locator('h1')).toContainText('Katalog');
});

test('Settings backup accessible', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[placeholder="Hamidullo"]', 'Settings Tester');
  await page.fill('input[type="email"]', `set${Date.now()}@example.com`);
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/bots/);

  await page.goto('/settings');
  await expect(page.locator('h1')).toContainText('Sozlamalar');
  await expect(page.locator('button:has-text("Zaxira olish")')).toBeVisible();
});
