import { test, expect } from '@playwright/test';

test('Register and login flow', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[placeholder="Hamidullo"]', 'Test User');
  await page.fill('input[type="email"]', `test${Date.now()}@example.com`);
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/bots/, { timeout: 10000 });
});

test('Create bot and open studio', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[placeholder="Hamidullo"]', 'Bot Tester');
  await page.fill('input[type="email"]', `bot${Date.now()}@example.com`);
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/bots/, { timeout: 10000 });

  await page.click('a:has-text("+ Yangi bot")');
  await expect(page).toHaveURL(/\/bots\/new/, { timeout: 5000 });

  await page.fill('input[placeholder="Masalan: Fast Food Bot"]', 'Test Bot');
  await page.fill('textarea', 'Test tavsif');

  // Aniq submit tugmasi: form ichidagi type="submit"
  await page.click('form button[type="submit"]');

  await expect(page).toHaveURL(/\/studio\//, { timeout: 15000 });
});
