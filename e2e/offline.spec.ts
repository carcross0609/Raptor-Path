import { expect, test } from '@playwright/test';

test('works offline after the first load', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByTestId('countdown')).toBeVisible();

  // Wait for the service worker to install and take control.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }),
      );
    }
  });

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('countdown')).toBeVisible();

  // Lazy-loaded pages come from the precache too.
  await page.getByRole('link', { name: 'Course' }).first().click();
  await expect(page.getByRole('heading', { name: 'Read this first' })).toBeVisible();
  await page.goto('/practice/instrumentComprehension');
  await expect(page.getByRole('button', { name: 'Start drill' })).toBeVisible();
  await context.setOffline(false);
});
