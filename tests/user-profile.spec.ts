import { test, expect } from './auth-utils';

test.slow();

async function openJohnProfile(page: import('@playwright/test').Page) {
  await page.goto('/search');

  await page.locator('input[name="q"]').fill('john@foo.com');
  await page.getByText('Users', { exact: true }).click();
  await page.getByRole('button', { name: 'Search' }).click();

  const profileLink = page.getByRole('link', {
    name: /john@foo\.com/,
  });

  await expect(profileLink).toBeVisible();

  const profileUrl = await profileLink.getAttribute('href');

  if (!profileUrl) {
    throw new Error('John profile link was not found');
  }

  await page.goto(profileUrl);
}

test('displays user profile information', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await openJohnProfile(page);

  // await expect(
  //   page.getByRole('heading', { name: 'User Profile' })
  // ).toBeVisible();

  await expect(
    page.getByRole('heading', { name: 'john@foo.com' })
  ).toBeVisible();

  await expect(page.getByText('Role:')).toBeVisible();

  await expect(
    page.getByText(/Public Word Clouds: \d+/)
  ).toBeVisible();
});

test('displays public Word Clouds or the empty message', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await openJohnProfile(page);

  await expect(
    page.getByRole('heading', { name: 'Public Word Clouds' })
  ).toBeVisible();

  const countText = await page.getByText(/Public Word Clouds: \d+/).textContent();
  const count = Number(countText?.match(/\d+/)?.[0]);

  if (count > 0) {
    await expect(page.locator('.row .card')).toHaveCount(count);
  } else {
    await expect(
      page.getByText('This user has no public word clouds.')
    ).toBeVisible();
  }
});

test('navigates back to Search', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await openJohnProfile(page);

  await page.getByRole('link', { name: 'Back to Search' }).click();

  await expect(page).toHaveURL(/\/search/);

  await expect(
    page.getByRole('heading', { name: 'Search' })
  ).toBeVisible();
});

test('returns 404 for a nonexistent user', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  const response = await page.goto('/user/999999999');

  expect(response?.status()).toBe(404);
});
