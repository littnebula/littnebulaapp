import { test, expect } from './auth-utils';

test.slow();

test('searches for users', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('/search');

  await page.locator('input[name="q"]').fill('john@foo.com');
  await page.getByText('Users', { exact: true }).click();
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/submitted=true/);

  await expect(
    page.getByRole('heading', { name: 'Users' })
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: /john@foo\.com/ })
  ).toBeVisible();

  await expect(
    page.getByRole('heading', { name: 'Public Word Clouds' })
  ).toBeHidden();
});

test('searches for public Word Clouds', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('/search');

  await page.getByText('Word Clouds', { exact: true }).click();
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/submitted=true/);

  await expect(
    page.getByRole('heading', { name: 'Public Word Clouds' })
  ).toBeVisible();

  await expect(page.locator('.card').first()).toBeVisible();
});

test('filters Word Clouds by tag', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('/search');

  const tagSelect = page.locator('select[name="tag"]');

  await expect(tagSelect.locator('option').nth(1)).toBeAttached();

  const firstTag = await tagSelect.locator('option').nth(1).getAttribute('value');

  if (!firstTag) {
    throw new Error('No Word Cloud tags are available');
  }

  await tagSelect.selectOption(firstTag);
  await page.getByText('Word Clouds', { exact: true }).click();
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/submitted=true/);

  await expect(
    page.getByRole('heading', { name: 'Public Word Clouds' })
  ).toBeVisible();

  await expect(page.locator('.card').first()).toBeVisible();
});

test('sorts Word Clouds using the available options', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('/search');

  await page.getByText('Word Clouds', { exact: true }).click();

  const sortOptions = ['recent', 'popular', 'views'];

  for (const option of sortOptions) {
    await page.locator('select[name="sort"]').selectOption(option);
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(new RegExp(`sort=${option}`));

    await expect(
      page.getByRole('heading', { name: 'Public Word Clouds' })
    ).toBeVisible();
  }
});

test('shows messages when no search results are found', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('/search');

  await page.locator('input[name="q"]').fill('zzzzunlikelysearch999');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/submitted=true/);

  await expect(page.getByText('No users found.')).toBeVisible();

  await expect(page.getByText('No public word clouds found.')).toBeVisible();
});
