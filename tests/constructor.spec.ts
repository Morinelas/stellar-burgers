import { test, expect } from '@playwright/test';

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      notFound: 'fallback'
    });
    await page.routeFromHAR('./tests/hars/auth.har', {
      notFound: 'fallback'
    });

    // POST /api/orders — через page.route, так как HAR требует точного совпадения тела запроса
    await page.route('**/api/orders', (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            name: 'Тестовый бургер',
            order: { number: 12345 }
          })
        });
      }
      return route.continue();
    });

    await page.context().addCookies([
      {
        name: 'accessToken',
        value: 'test-access-token',
        domain: 'localhost',
        path: '/'
      }
    ]);

    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });
  });

  test.afterEach(async ({ page }) => {
    await page.evaluate(() => localStorage.clear());
    await page.context().clearCookies();
  });

  test('Добавление ингредиента из списка в конструктор', async ({ page }) => {
    await page.waitForSelector('[data-testid="ingredient"]');
    const bunAddButton = page
      .locator('[data-testid="ingredient"]')
      .filter({ hasText: 'Краторная булка N-200i' })
      .locator('button');
    await bunAddButton.click();

    const constructorBun = page.locator('[data-testid="constructor-bun-top"]');
    await expect(constructorBun).toBeVisible();
  });

  test('Открытие и закрытие модального окна с описанием ингредиента', async ({
    page
  }) => {
    await page.waitForSelector('[data-testid="ingredient"]');
    const firstIngredient = page.locator('[data-testid="ingredient"]').first();
    const ingredientName = await firstIngredient
      .locator('p')
      .last()
      .textContent();

    await firstIngredient.click();

    const modal = page.locator('[data-testid="modal"]');
    await expect(modal).toBeVisible();

    // Проверяем, что в модалке отображается название именно этого ингредиента
    const modalTitle = modal.locator('h3').last();
    await expect(modalTitle).toHaveText(ingredientName || '');

    // Закрываем по крестику
    const closeButton = page.locator('[data-testid="modal-close"]');
    await closeButton.click();
    await expect(modal).not.toBeVisible();
  });

  test('Создание заказа', async ({ page }) => {
    await page.waitForSelector('[data-testid="ingredient"]');
    const bunAddButton = page
      .locator('[data-testid="ingredient"]')
      .filter({ hasText: 'Краторная булка N-200i' })
      .locator('button');
    await bunAddButton.click();

    const orderButton = page.locator('button', { hasText: 'Оформить заказ' });
    await orderButton.click();

    const modal = page.locator('[data-testid="modal"]');
    await expect(modal).toBeVisible();

    const orderNumber = page.locator('[data-testid="order-number"]');
    await expect(orderNumber).toHaveText('12345');

    const closeButton = page.locator('[data-testid="modal-close"]');
    await closeButton.click();

    const constructorBun = page.locator('[data-testid="constructor-bun-top"]');
    await expect(constructorBun).not.toBeVisible();
  });
});