import { test, expect } from '@playwright/test';

const INGREDIENTS_MOCK = {
  success: true,
  data: [
    {
      _id: '643d69a5c3f7b9001cfa093c',
      name: 'Краторная булка N-200i',
      type: 'bun',
      proteins: 80,
      fat: 24,
      carbohydrates: 53,
      calories: 420,
      price: 1255,
      image: 'https://code.s3.yandex.net/react/code/bun-02.png',
      image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
      image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png'
    },
    {
      _id: '643d69a5c3f7b9001cfa0941',
      name: 'Биокотлета из марсианской Магнолии',
      type: 'main',
      proteins: 420,
      fat: 142,
      carbohydrates: 242,
      calories: 4242,
      price: 424,
      image: 'https://code.s3.yandex.net/react/code/meat-01.png',
      image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
      image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png'
    },
    {
      _id: '643d69a5c3f7b9001cfa0945',
      name: 'Соус с шипами Антарианского плоскоходца',
      type: 'sauce',
      proteins: 101,
      fat: 99,
      carbohydrates: 100,
      calories: 100,
      price: 88,
      image: 'https://code.s3.yandex.net/react/code/sauce-01.png',
      image_mobile: 'https://code.s3.yandex.net/react/code/sauce-01-mobile.png',
      image_large: 'https://code.s3.yandex.net/react/code/sauce-01-large.png'
    }
  ]
};

const USER_MOCK = {
  success: true,
  user: { email: 'test@test.ru', name: 'TestUser' }
};

const ORDER_MOCK = {
  success: true,
  name: 'Тестовый бургер',
  order: { number: 12345 }
};

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    // Перехватываем запросы API
    await page.route('**/api/ingredients', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(INGREDIENTS_MOCK)
      })
    );
    await page.route('**/api/auth/user', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(USER_MOCK)
      })
    );
    await page.route('**/api/orders', (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(ORDER_MOCK)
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