import { expect, test } from '@playwright/test';

test('countdown, log a flight, run a 10-item math drill', async ({ page }) => {
  await page.goto('/');

  // The next critical deadline countdown is visible.
  await expect(page.getByTestId('countdown')).toBeVisible();
  await expect(page.getByText('Next critical deadline')).toBeVisible();

  // Log a flight and see the hours update.
  await page.getByRole('link', { name: 'Logbooks' }).first().click();
  await expect(page.getByTestId('total-hours')).toHaveText('0.0');
  await page.getByRole('button', { name: 'Log a flight' }).click();
  await page.getByRole('textbox', { name: /Aircraft/ }).fill('C172S N12345');
  await page.getByRole('textbox', { name: /Instructor/ }).fill('CFI Smith');
  await page.getByRole('spinbutton', { name: /Total hours/ }).fill('1.5');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('total-hours')).toHaveText('1.5');
  await expect(page.getByTestId('pcsm-eligible')).toContainText('1.5 / 60');
  await expect(page.getByRole('cell', { name: 'C172S N12345' })).toBeVisible();

  // The dashboard readiness tile reflects it too.
  await page.getByRole('link', { name: 'Dashboard' }).first().click();
  await expect(page.getByTestId('eligible-hours')).toContainText('1.5');

  // Run one 10-item math drill.
  await page.getByRole('link', { name: 'Practice' }).first().click();
  await page.getByRole('link', { name: /^Math/ }).click();
  await page.getByRole('button', { name: 'Start drill' }).click();
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Item ${i + 1} of 10`)).toBeVisible();
    await page.getByRole('group', { name: 'Answer choices' }).getByRole('button').first().click();
  }

  // The result is saved.
  await expect(page.getByTestId('drill-summary')).toBeVisible();
  await expect(page.getByText('Result saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: /All drills/ }).click();
  await expect(page.getByRole('link', { name: /^Math/ })).toContainText('Last:');
});
