import { prisma } from './lib/prisma';
import { Role, VisibilityType } from '@prisma/client';
import { hash } from 'bcrypt';
import * as config from '../config/settings.development.json';

async function main() {
  console.log('Seeding the database');
  const password = await hash('changeme', 10);

  for (const account of config.defaultAccounts) {
    const role = (account.role as Role) || Role.USER;
    console.log(`  Creating user: ${account.email} with role: ${role}`);
    await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        email: account.email,
        password,
        role,
        displayIcon: 'user',
      },
    });
  }

  for (const wordcloud of config.JohnWordcloudData) {
    console.log(`  Creating WordCloud: ${wordcloud.title} owned by: ${wordcloud.owner}`);
    let visib: VisibilityType = "PRIVATE";
    if (wordcloud.visibility === "RESTRICTED") {visib = "RESTRICTED"}
    else if (wordcloud.visibility === "PUBLIC") (visib = "PUBLIC") 
    await prisma.wordCloud.upsert({
      where: { id: wordcloud.id },
      update: {},
      create: {
        title: wordcloud.title,
        description: wordcloud.description,
        bibliography: wordcloud.bibliography,
        visibility: visib,
        tags: wordcloud.tags,
        owner: wordcloud.owner,
        language: wordcloud.language,
        creatorId: 2,
        wordData:{
          createMany: {
            data: wordcloud.wordData
          }
        }
      },
    });
  }
  for (const wordcloud of config.AdminWordcloudData) {
    console.log(`  Creating WordCloud: ${wordcloud.title} owned by: ${wordcloud.owner}`);
    let visib: VisibilityType = "PRIVATE";
    if (wordcloud.visibility === "RESTRICTED") {visib = "RESTRICTED"}
    else if (wordcloud.visibility === "PUBLIC") (visib = "PUBLIC") 
    await prisma.wordCloud.upsert({
      where: { id: wordcloud.id },
      update: {},
      create: {
        title: wordcloud.title,
        description: wordcloud.description,
        bibliography: wordcloud.bibliography,
        visibility: visib,
        tags: wordcloud.tags,
        owner: wordcloud.owner,
        language: wordcloud.language,
        creatorId: 1,
        wordData:{
          createMany: {
            data: wordcloud.wordData
          }
        }
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
