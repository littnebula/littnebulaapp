import { prisma } from './lib/prisma';
import { Role } from '@prisma/client';
import { addNewWordCloud } from './lib/dbActions';
import { hash } from 'bcrypt';
import * as config from '../config/class.demonstration.json';
import { ICON_DICTIONARY } from './components/DynamicIconDisplay';

async function main() {
  console.log('Seeding the database');
  // const password = await hash('changeme', 10);
  const iconnames: string[] = Object.keys(ICON_DICTIONARY)
  for (const account of config.defaultAccounts) {
    const role = (account.role as Role) || Role.USER;
    const password = await hash(account.password, 10);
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

  for (const wordcloud of config.WordcloudData) {
    console.log(`  Creating WordCloud: ${wordcloud.title} owned by: ${wordcloud.owner}`);
    wordcloud.displayColorHue = Math.floor(Math.random() * 360)
    wordcloud.displayColorSat = Math.floor(Math.random() * 60 + 40)
    wordcloud.displayColorLit = Math.floor(Math.random() * 30 + 50)
    wordcloud.displayIcon = iconnames[Math.floor(Math.random() * iconnames.length)]
    await addNewWordCloud(wordcloud, false);
  }
  // for (const cluster of config.ClusterData) {
  //   console.log(`  Creating Cluster: ${cluster.title} owned by: ${cluster.owner}`);
    
  // }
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
