import { test, expect } from './auth-utils';

test.slow();
test('can authenticate a specific user', async ({ getUserPage }) => {

  // Call the getUserPage fixture with users signin info to get authenticated session for user
  const customUserPage = await getUserPage('john@foo.com', 'changeme');

  // Navigate to the home page and wait for post-login indicator
  await customUserPage.goto('http://localhost:3000/');
  await expect(
    customUserPage.getByRole('button', { name: 'john@foo.com' })
  ).toBeVisible({ timeout: 10000 });

  // Now check for navigation links and headings
  await expect(
    customUserPage.getByRole('link', { name: 'My Profile' })
  ).toBeVisible({ timeout: 5000 });
  // await expect(
  //   customUserPage.getByRole('link', { name: 'List Stuff' })
  // ).toBeVisible({ timeout: 5000 });
  
  // Testing Search Page
  await customUserPage.getByRole('link', { name: 'Search' }).click();
  await expect(
    customUserPage.getByText('Search for users and public word clouds.')
  ).toBeVisible({ timeout: 5000 });
  await expect(
    customUserPage.getByRole('button', { name: 'Search' })
  ).toBeVisible({ timeout: 3000})

  // Testing My Profile and navigation to add wordcloud page
  await customUserPage.getByRole('link', { name: 'My Profile' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: 'My Dashboard' })
  ).toBeVisible({ timeout: 5000 });
  await customUserPage.getByRole('link', { name: 'Embark on New Voyage' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: 'Embark on Voyage, Start a new Territory' })
  ).toBeVisible({ timeout: 5000 });
  // testing invalid inputs
  await customUserPage.getByRole('button', { name: 'Submit' }).click(); 
  await expect(
    customUserPage.getByText('sourceText is a required field')
  ).toBeVisible({ timeout: 3000 });
  // testing valid inputs
  await customUserPage.getByLabel('Source Text').fill('Some Sample Source Text Input');
  await customUserPage.getByLabel('Source Bibliography').fill('Demo Bibliography');
  await customUserPage.getByLabel('Title').fill('Production Cluster A');
  await customUserPage.getByLabel('Tags').fill('Unit Testing');
  await customUserPage.getByLabel('Description').fill('Sample Description');
  await customUserPage.getByRole('button', { name: 'Submit' }).click(); 
  await expect(
    customUserPage.getByText('Your item has been added')
  ).toBeVisible({ timeout: 6000 });


  // Testing landing page and viewing WordCloud page
  await customUserPage.getByAltText('Organization logo').click();
  const recentColumn = customUserPage.locator('.col-md-5', {
    has: customUserPage.getByRole('heading', { name: 'Recent Territories' })
  });
  const targetCard = recentColumn.locator('div.py-1', {
    hasText: 'Story 1'
  });

  await expect(targetCard).toBeVisible();
  await targetCard.getByRole('link').click();
  
  // Testing Edit option
  await expect(
    customUserPage.getByRole('link', { name: 'Edit' })
  ).toBeVisible({ timeout: 5000 })

  await customUserPage.getByRole('link', { name: 'Edit' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: "Edit Territory Aspects"})
  ).toBeVisible({timeout: 5000})
  await expect(
    customUserPage.getByRole('button', { name: "Delete This Territory"})
  ).toBeVisible({timeout: 5000})
  
  // Testing Cluster Creation page
  await customUserPage.getByRole('link', { name: 'My Profile' }).click();
  await expect(
    customUserPage.getByRole('link', { name: "Organize a New Cluster"})
  ).toBeVisible({timeout: 5000});
  
  await customUserPage.getByRole('link', { name: 'Organize a New Cluster' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: "Create a New Cluster"})
  ).toBeVisible({timeout: 5000});

});
