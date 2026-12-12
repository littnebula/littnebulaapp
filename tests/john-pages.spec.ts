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
    customUserPage.getByRole('link', { name: 'Dashboard' })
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

  // Testing Dashboard and navigation to add wordcloud page
  await customUserPage.getByRole('link', { name: 'Dashboard' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: 'My Dashboard' })
  ).toBeVisible({ timeout: 5000 });
  await customUserPage.getByRole('link', { name: 'Embark on New Voyage' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: 'Embark on Voyage, Start a new Territory' })
  ).toBeVisible({ timeout: 5000 });
  // testing invalid inputs
  await customUserPage.getByRole('button', { name: 'Add Territory' }).click(); 
  await expect(
    customUserPage.getByText('Your Territory has been created')
  ).toBeHidden({ timeout: 3000 });
  // testing valid inputs
  await customUserPage.locator('#sourcetextinput').fill('Some Sample Source Text Input');
  await customUserPage.locator('#biblioinput').fill('Demo Bibliography');
  await customUserPage.locator('#titleinput').fill('Production Territory A');
  await customUserPage.locator('#tagsinput').fill('Unit Testing');
  await customUserPage.locator('#descriptinput').fill('Sample Description');
  await customUserPage.getByRole('button', { name: 'Add Territory' }).click(); 
  const examinepage = customUserPage.getByRole('heading', { name: 'Production Territory A' });
  await expect(examinepage).toBeVisible({ timeout: 5000 });


  // Testing landing page and viewing WordCloud page
  await customUserPage.getByAltText('Organization logo').click();
  const recentSection = customUserPage.locator('.darkcard2', {
    has: customUserPage.getByRole('heading', { name: 'Recent Territories' }),
  });
  const targetCard = recentSection.getByRole('link', { name: 'Story 1' });

  await expect(targetCard).toBeVisible();
  await targetCard.click();
  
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
  await customUserPage.getByRole('link', { name: 'Dashboard' }).click();
  await expect(
    customUserPage.getByRole('link', { name: "Organize a New Cluster"})
  ).toBeVisible({timeout: 5000});
  
  await customUserPage.getByRole('link', { name: 'Organize a New Cluster' }).click();
  await expect(
    customUserPage.getByRole('heading', { name: "Create a New Cluster"})
  ).toBeVisible({timeout: 5000});

  // testing Govern Nebula edit page
  await customUserPage.getByRole('link', { name: 'Dashboard' }).click();
  await expect(
    customUserPage.getByRole('link', { name: "Govern My Nebula"})
  ).toBeVisible({timeout: 5000});
  customUserPage.getByRole('link', { name: "Govern My Nebula"}).click();
  await expect(
    customUserPage.getByRole('heading', { name: "Nubes Tuas Forma, Astra Tua Fac"})
  ).toBeVisible({timeout: 5000});

  // testing Collection View page
  await customUserPage.goto('/analyze/50');
  await expect(
    customUserPage.getByRole('heading', { name: "Cluster 1"})
  ).toBeVisible({timeout: 5000});
  await customUserPage.goto('/editCollection/50');
  await expect(
    customUserPage.getByRole('heading', { name: "Edit Cluster Aspects"})
  ).toBeVisible({timeout: 5000});
  await expect(
    customUserPage.getByRole('button', { name: "Delete This Cluster"})
  ).toBeVisible({timeout: 5000})

  // testing legal notice page
  await customUserPage.goto('/legalNotice');
  await expect(
    customUserPage.getByRole('heading', { name: "Legal Disclaimer For Use of LittNebula Application"})
  ).toBeVisible({timeout: 5000});

  
});
