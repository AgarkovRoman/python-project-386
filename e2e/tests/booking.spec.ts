import { expect, test } from '@playwright/test';

const BACKEND_URL = 'http://localhost:8000/api';

test('гость бронирует слот, а владелец видит запись в предстоящих встречах', async ({ page }) => {
  const title = `Созвон ${Date.now()}`;

  // Владелец создаёт тип события через форму.
  await page.goto('/event-types/new');
  await page.getByLabel('Название').fill(title);
  await page.getByLabel('Описание').fill('Тестовое описание типа события');
  await page.getByLabel('Длительность, мин').fill('30');
  await page.getByRole('button', { name: 'Создать' }).click();

  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  // Гость открывает список видов брони и выбирает созданный тип.
  await page.getByRole('link', { name: 'Виды брони' }).click();
  await page.getByRole('heading', { name: title }).click();

  // Выбирает первый свободный слот на сегодня.
  const slotButton = page.getByRole('button', { name: /^\d{2}:\d{2}$/ }).first();
  await slotButton.waitFor();
  const slotLabel = await slotButton.textContent();
  await slotButton.click();

  await expect(page.getByRole('heading', { name: /^Запись на/ })).toBeVisible();
  await page.getByLabel('Имя').fill('Иван Гость');
  await page.getByLabel('Email').fill('guest@example.com');
  await page.getByRole('button', { name: 'Записаться' }).click();

  // Модалка закрывается — бронирование прошло без конфликта.
  await expect(page.getByRole('heading', { name: /^Запись на/ })).not.toBeVisible();

  // Владелец видит запись в списке предстоящих встреч.
  await page.getByRole('link', { name: 'Предстоящие встречи' }).click();
  const row = page.getByRole('row').filter({ hasText: 'Иван Гость' });
  await expect(row).toBeVisible();
  await expect(row).toContainText(title);
  await expect(row).toContainText('guest@example.com');
  if (slotLabel) {
    await expect(row).toContainText(slotLabel);
  }
});

test('повторная запись на уже занятый слот показывает ошибку', async ({ page, request }) => {
  const createResponse = await request.post(`${BACKEND_URL}/event-types`, {
    data: { title: 'Быстрый созвон', description: '', durationMinutes: 30 },
  });
  const eventType = await createResponse.json();

  await page.goto(`/event-types/${eventType.id}`);

  const slotButton = page.getByRole('button', { name: /^\d{2}:\d{2}$/ }).first();
  await slotButton.waitFor();

  const slotsResponse = await request.get(`${BACKEND_URL}/event-types/${eventType.id}/slots`);
  const slots = await slotsResponse.json();
  const targetSlot = slots[0];

  // Кто-то другой успевает забронировать тот же слот, пока форма ещё открыта.
  const raceBooking = await request.post(`${BACKEND_URL}/bookings`, {
    data: {
      eventTypeId: eventType.id,
      start: targetSlot.start,
      guestName: 'Гость 1',
      guestEmail: 'first@example.com',
    },
  });
  expect(raceBooking.status()).toBe(201);

  await slotButton.click();
  await page.getByLabel('Имя').fill('Гость 2');
  await page.getByLabel('Email').fill('second@example.com');
  await page.getByRole('button', { name: 'Записаться' }).click();

  await expect(page.getByText('Это время уже занято, выберите другой слот')).toBeVisible();
});
