import { test, expect } from './auth-utils';

test.slow();
test('test access to admin page', async ({ getUserPage }) => {
  // Call the getUserPage fixture with admin signin info to get authenticated session for admin
  const adminPage = await getUserPage('admin@foo.com', 'changeme');

  // Navigate to the home page and wait for post-login indicator
  await adminPage.goto('http://localhost:3000/');
  await expect(
    adminPage.getByRole('button', { name: 'admin@foo.com' })
  ).toBeVisible({ timeout: 10000 });

  // Check for navigation elements
  await expect(
    adminPage.getByAltText('Organization logo')
  ).toBeVisible({timeout: 5000})

  // Search Menu
  await adminPage.getByRole('link', { name: 'Search' }).click();
  await expect(
    adminPage.getByText('Search for users and public word clouds.')
  ).toBeVisible({ timeout: 5000 });
  await expect(
    adminPage.getByRole('button', { name: 'Search' })
  ).toBeVisible({ timeout: 3000})

  await expect(
    adminPage.getByRole('link', { name: 'Dashboard' })
  ).toBeVisible({ timeout: 5000 });
  
  await adminPage.getByAltText('Organization logo').click();
  const recentSection = adminPage.locator('.darkcard2', {
    has: adminPage.getByRole('heading', { name: 'Recent Territories' }),
  });

  // 2. Click the specific WordCloudCard by its title link (e.g., "Story 1")
  const targetCard = recentSection.getByRole('link', { name: 'Story 1' });

  await expect(targetCard).toBeVisible();
  await targetCard.click();
  
  await expect(
    adminPage.getByRole('link', { name: 'Edit' })
  ).toBeHidden({ timeout: 5000 })

  // Test Admin page
  await adminPage.getByAltText('Organization logo').click();
  await adminPage.locator('#admin-nav').click();
  await expect(
    adminPage.getByRole('heading', { name: 'User Management' })
  ).toBeVisible({ timeout: 5000 });

  await expect(
    adminPage.getByRole('link', { name: 'View All Reports' })
  ).toBeVisible();
  
  // Test List Stuff adminPage
  // await adminPage.getByRole('link', { name: 'List Stuff' }).click();
  // await expect(
  //   adminPage.getByRole('heading', { name: 'Stuff' })
  // ).toBeVisible({ timeout: 5000 });

});