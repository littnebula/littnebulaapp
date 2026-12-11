'use server';
import { VisibilityType, Prisma, Word, CloudAnalytics, UserPrivileges, ReportStatus } from '@prisma/client';
import { hash } from 'bcrypt';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { calculateCloudAnalytics, FillerWordsRef, generateWordCloudData, languageSet, WCGenData  } from './WordCloudActions';
import { revalidatePath } from 'next/cache';
import { ICON_DICTIONARY } from '@/components/DynamicIconDisplay';
import { auth } from './auth';
import { adminProtectedPage } from './page-protection';



/**
 * Creates a new user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function createUser(credentials: { email: string; password: string }) {
  // console.log(`createUser data: ${JSON.stringify(credentials, null, 2)}`);
  const password = await hash(credentials.password, 10);
  const iconSet = Object.keys(ICON_DICTIONARY)
  await prisma.user.create({
    data: {
      email: credentials.email,
      password,
      displayIcon: iconSet[Math.floor(Math.random() * iconSet.length)],
      displayColorHue: Math.floor(Math.random() * 360),
      displayColorSat: Math.floor(Math.random() * 21 + 80),
      displayColorLit: Math.floor(Math.random() * 21 + 50),
    },
  });
}

/**
 * Changes the password of an existing user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function changePassword(credentials: { email: string; password: string }) {
  // console.log(`changePassword data: ${JSON.stringify(credentials, null, 2)}`);
  const password = await hash(credentials.password, 10);
  await prisma.user.update({
    where: { email: credentials.email },
    data: {
      password,
    },
  });
}

export async function changeUserColorIcon(data: { id: number, icon: string, hue: number, sat: number, lit: number }) {
  // console.log(`changePassword data: ${JSON.stringify(credentials, null, 2)}`);
  await prisma.user.update({
    where: { id: data.id },
    data: {
      displayIcon: data.icon,
      displayColorHue: data.hue,
      displayColorSat: data.sat,
      displayColorLit: data.lit
    },
  });
}

export async function addNewWordCloud(wc: { 
  sourceText: string; 
  bibliography: string;
  language: string;
  title: string;
  description: string;
  tags: string;
  visibility: string;
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
  owner: string;
  creatorId: number;
  filterstyle: string;
  }, redir: boolean = true) {
  // console.log(`new cloud data: ${JSON.stringify(wc, null, 2)}`);
  const wordCloudGenResult: WCGenData = generateWordCloudData(wc.sourceText, wc.language, wc.filterstyle)
  const wordsToBeAdded: Prisma.WordCreateWithoutWordcloudInput[] = []
  wordCloudGenResult.wordcloud.forEach((word) => {
    wordsToBeAdded.push(
      { text: word.text, value: word.value }
    )
  })
  const analytics = calculateCloudAnalytics(wordCloudGenResult.wordcloud, wordCloudGenResult.totalwords, 10)
  let vis: VisibilityType = 'PRIVATE';
  if (wc.visibility === 'RESTRICTED') {
    vis = 'RESTRICTED';
  } else if (wc.visibility === 'PUBLIC') {
    vis = 'PUBLIC';
  }

  const wcdata = {
    title: wc.title,
    description: wc.description,
    language: wc.language,
    sourceTotal: wordCloudGenResult.totalwords,
    wordData: {
      create: wordsToBeAdded
    },
    displayCount: 10,
    bibliography: wc.bibliography,
    tags: wc.tags.split(" ").filter((str) => str.trim().length > 0),
    visibility: vis,
    displayColorHue: wc.displayColorHue,
    displayColorSat: wc.displayColorSat,
    displayColorLit: wc.displayColorLit,
    displayIcon: wc.displayIcon,
    analytics: {
      create: analytics
    },
    owner: wc.owner,
    creatorId: wc.creatorId,
  }
  // console.log(wcdata);
  const newWC = await prisma.wordCloud.create({
    data: wcdata
  });
  if (redir) { redirect(`/examine/${newWC.id}`) }
}

export async function uploadNewWordCloudFromFiles(data: { 
  src: string; 
  biblio: string;
  lang: string;
  title: string;
  desc: string;
  tags: string;
  visib: string;
  filter: string;
  }[], 
  owner: string, 
  creatorId: number,
  colldata?: {
    title: string,
    desc: string,
    visib: string,
    trends: string,
  },
  ): Promise<string> {
  const iconnames: string[] = Object.keys(ICON_DICTIONARY)
  const createOperations = data.flatMap((wc) => {
    const wordCloudGenResult: WCGenData = generateWordCloudData(wc.src, wc.lang, wc.filter);
    
    if (wordCloudGenResult.totalwords === 0) {
      return [];
    }
    const wordsToBeAdded: Prisma.WordCreateWithoutWordcloudInput[] = 
      wordCloudGenResult.wordcloud.map((word) => ({
        text: word.text,
        value: word.value,
      }));
    const analytics = calculateCloudAnalytics(wordCloudGenResult.wordcloud, wordCloudGenResult.totalwords, 10)
    
    let vis: VisibilityType = 'PRIVATE';
    if (wc.visib === 'RESTRICTED') vis = 'RESTRICTED';
    else if (wc.visib === 'PUBLIC') vis = 'PUBLIC';
    let languageid: string = 'en';
    if (Object.keys(languageSet).includes(wc.lang)) {
      languageid = wc.lang;
    }
    return prisma.wordCloud.create({
      data: {
        title: wc.title.slice(0, 300),
        description: wc.desc.slice(0, 3000),
        language: languageid,
        sourceTotal: wordCloudGenResult.totalwords,
        wordData: {
          create: wordsToBeAdded,
        },
        analytics: {
          create: analytics,
        },
        displayCount: 10,
        bibliography: wc.biblio.slice(0, 3000),
        tags: wc.tags.slice(0, 300).split(' ').filter((str) => str.trim().length > 0),
        visibility: vis,
        displayColorHue: Math.floor(Math.random() * 360),
        displayColorSat: Math.floor(Math.random() * 80 + 20),
        displayColorLit: Math.floor(Math.random() * 30 + 50),
        displayIcon: iconnames[Math.floor(Math.random() * iconnames.length)],
        owner: owner,
        creatorId: creatorId,
      },
    });
  });

  // Execute all creates safely in a single transaction
  const createdWordClouds = await prisma.$transaction(createOperations);
  
  if (colldata && createdWordClouds.length > 1) {
    // use word clouds reference to place into a batch
    let vis: VisibilityType = 'PRIVATE';
    if (colldata.visib === 'RESTRICTED') vis = 'RESTRICTED';
    else if (colldata.visib === 'PUBLIC') vis = 'PUBLIC';
    await prisma.collection.create({
      data: {
        title: colldata.title,
        description: colldata.desc,
        visibility: vis,
        dataset: {
          create: createdWordClouds.map((wc) => ({
            wordcloud: {
              connect: { id: wc.id }
            }
          }))
        },
        trendingWords: colldata.trends.trim().toUpperCase().split(' ').filter((str) => str.trim().length > 0),
        
        displayColorHue: Math.floor(Math.random() * (359 - 0 + 1)),
        displayColorSat: Math.floor(Math.random() * (100 - 80 + 1) + 80),
        displayColorLit: Math.floor(Math.random() * (70 - 50 + 1) + 50),

        owner: owner,
        userId: creatorId,
      }
    });
  }

  const resultMessage: string = `${createdWordClouds.length} / ${data.length} Territories Successfully Created.`
  if (colldata && createdWordClouds.length > 1) {
    return resultMessage + '\nNew Cluster Organized.'
  }
  return resultMessage
}

export async function editWordCloud(wc: { 
  id: number;
  bibliography: string;
  language: string;
  title: string;
  description: string;
  displayCount: number;
  tags: string;
  editors?: string | undefined;
  visibility: string;
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
  displayScale?: number;
  randomseed?: number;
  owner: string;
  creatorId: number;
  }) {
  // console.log(`given cloud data: ${JSON.stringify(wc, null, 2)}`);
  let vis: VisibilityType = 'PRIVATE';
  if (wc.visibility === 'RESTRICTED') {
    vis = 'RESTRICTED';
  } else if (wc.visibility === 'PUBLIC') {
    vis = 'PUBLIC';
  }

  await prisma.wordCloud.update({
    where: { id: wc.id },
    data: {
      title: wc.title,
      description: wc.description,
      bibliography: wc.bibliography,
      visibility: vis,
      displayCount: wc.displayCount,
      language: wc.language,

      displayColorHue: wc.displayColorHue,
      displayColorSat: wc.displayColorSat,
      displayColorLit: wc.displayColorLit,
      displayIcon: wc.displayIcon,
      displayScale: wc.displayScale,
      randomseed: wc.randomseed,

      tags: wc.tags.split(" ").filter((str) => str.trim().length > 0),
      editors: wc.editors?.split(" ").filter((str) => str.trim().length > 0),

      owner: wc.owner,
      creatorId: wc.creatorId
    },
  });
  await updateWordCloudAnalytics(wc.id);
  redirect(`/examine/${wc.id}`);
}

// update analytics calculation when wordlcoud is updated and created
export async function updateWordCloudAnalytics(wordcloudId: number) {
  const wordcloud = await prisma.wordCloud.findUnique({
    where: {id: wordcloudId}
  })
  if (!wordcloud) {
    throw new Error('WordCloud not found'); // Or return null / notFound()
  }
  const words: Word[] = await prisma.word.findMany({
    where: {wordcloudId: wordcloud.id}
  })
  const analytics: CloudAnalytics = calculateCloudAnalytics(words, wordcloud.sourceTotal, wordcloud.displayCount) as CloudAnalytics
  analytics.wordcloudId = wordcloudId
  await prisma.cloudAnalytics.upsert({
    where: { wordcloudId: wordcloud.id },
    update: {
      ...analytics, // Overwrites existing analytics if found
    },
    create: {
      ...analytics,
    },
  })
}




export async function incrementWordCloudViews(id: number) {
  await prisma.wordCloud.update({
    where: { id },
    data: {
      views: { increment: 1 }
    },
  });
}

export async function onIgnoreText({words, wcid}: {words: string, wcid: number }) {
  const wordset: string[] = words.toUpperCase().split(' ').filter((str) => str.trim().length > 0);
  await prisma.word.updateMany({
    where: {
      wordcloudId: wcid,
      text: { in: wordset }, 
      value: { gt: 0},
      },
    data: {
      value: { multiply: -1.0 }
    },
  });
  
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}

export async function onIgnoreValue({threshold, wcid}: {threshold: number, wcid: number }) {
  await prisma.word.updateMany({
    where: {
      wordcloudId: wcid,
      value: { gt: 0, lt: threshold},
      },
    data: {
      value: { multiply: -1.0 }
    },
  });
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}

export async function reEnableText({words, wcid}: {words: string, wcid: number }) {
  const wordset: string[] = words.toUpperCase().split(' ').filter((str) => str.trim().length > 0);
  await prisma.word.updateMany({
    where: {
      wordcloudId: wcid,
      text: { in: wordset }, 
      value: { lt: 0},
      },
    data: {
      value: { multiply: -1.0 }
    },
  });
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}

export async function reEnableValue({threshold, wcid}: {threshold: number, wcid: number }) {
  await prisma.word.updateMany({
    where: {
      wordcloudId: wcid,
      value: { lt: threshold },
      },
    data: {
      value: { multiply: -1.0 }
    },
  });
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}

export async function mergeSimilarsintoWord({wcid, mergeWord, similarWords}: {wcid: number, mergeWord: string, similarWords: string}) {
  const mergeFinal = await prisma.word.findFirst({
    where: {
      wordcloudId: wcid,
      text: mergeWord.toUpperCase(),
    }
  })
  if (!mergeFinal) {
    return;
  }
  const targets = similarWords.toUpperCase().split(' ').filter((str) => (str.trim().length > 0) && (str !== mergeWord));
  const totalValue = await prisma.$transaction(async (tx) => {
    const whereClause = {
      wordcloudId: wcid,
      text: { in: targets },
    };

    // 1. Fetch matching words
    const similars = await tx.word.findMany({ where: whereClause });

    // 2. Sum the absolute value of each word's value
    const totalValue = similars.reduce((sum, word) => sum + Math.abs(word.value), 0);

    // 3. Delete all matching words
    await tx.word.deleteMany({ where: whereClause });

    return totalValue;
  });

  await prisma.word.update({
    where: {
      id: mergeFinal.id
    },
    data: {
      value: {
        increment: totalValue
      }
    }
  })
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}

// export async function deleteText({words, wcid}: {words: string, wcid: number }) {
//   const wordset: string[] = words.toUpperCase().split(' ').filter((str) => str.trim().length > 0);
//   await prisma.word.deleteMany({
//     where: {
//       wordcloudId: wcid,
//       text: { in: wordset },
//     }
//   });
//   await updateWordCloudAnalytics(wcid);
//   revalidatePath(`/edit/${wcid}`);
// }

// export async function deleteLowValue({threshold, wcid}: {threshold: number, wcid: number }) {
//   await prisma.word.deleteMany({
//       where: {
//       wordcloudId: wcid,
//       value: {lt: threshold},
//     }
//   });
//   await updateWordCloudAnalytics(wcid);
//   revalidatePath(`/edit/${wcid}`);
// }

export async function filterFillerWords({wcid, language, filterstyle}: { wcid: number, language: string, filterstyle: string}) {
  const fillerList: string[] = FillerWordsRef[language].map(str => str.toUpperCase());
  if (filterstyle === 'RemoveFiller') {
    await prisma.word.deleteMany({
    where: {
      wordcloudId: wcid,
      text: { in: fillerList },
    }
  });
  } else if (filterstyle === 'IgnoreFiller') {
    await prisma.word.updateMany({
      where: {
        wordcloudId: wcid,
        text: { in: fillerList }, 
        value: { gt: 0},
        },
      data: {
        value: { multiply: -1.0 }
      },
    });
  }
  await updateWordCloudAnalytics(wcid);
  revalidatePath(`/edit/${wcid}`);
}


// export async function increaseWord(id: number, add: number) {
//   await prisma.word.update({
//     where: { id },
//     data: {
//       value: { increment: add }
//     },
//   });
// }

export async function setWordAnnotation(id: number, annot: string | null | undefined) {
  // console.log('annotating word: ', id, annot);
  await prisma.word.update({
    where: { id },
    data: {
      annotation: { set: annot }
    },
  });
}

export async function deleteWordCloud(id: number) {
  // console.log(`deleteWordCloud id: ${id}`);
  await prisma.wordCloud.delete({
    where: { id },
  });
  // After deleting, redirect to the landing page
  redirect('/myprofile');
}

// export async function deleteWord(id: number) {
//   await prisma.word.delete({
//     where: { id },
//   });
// }

export async function addComment({
  comment, 
  wordcloudId, 
  collectionId,
  owner,
  userId,
  }: { 
    comment: string, 
    wordcloudId?: number, 
    collectionId?: number,
    owner: string,
    userId: number
  }) {
  await prisma.comment.create({
    data: {
      comment,
      wordcloudId,
      collectionId,
      owner,
      userId
    },
  });

}

export async function toggleWCBookmark(userId: number, wordcloudId: number) {
  const existingBookmark = await prisma.bookmarkedWC.findUnique({
    where: {
      userId_wordcloudId: {
        userId,
        wordcloudId,
      },
    },
  });

  if (existingBookmark) {
    await prisma.bookmarkedWC.delete({
      where: {
        userId_wordcloudId: {
          userId,
          wordcloudId,
        },
      },
    });
    await prisma.wordCloud.update({
      where: { id: wordcloudId },
      data: {
        bookmarks: { decrement: 1 },
      },
    });
  } else {
    await prisma.bookmarkedWC.create({
      data: {
        userId,
        wordcloudId,
      },
    });
    await prisma.wordCloud.update({
      where: { id: wordcloudId },
      data: {
        bookmarks: { increment: 1 },
      },
    });
  }
}

export async function toggleCOLLBookmark(userId: number, collectionId: number) {
  const existingBookmark = await prisma.bookmarkedColl.findUnique({
    where: {
      userId_collectionId: {
        userId,
        collectionId,
      },
    },
  });

  if (existingBookmark) {
    await prisma.bookmarkedColl.delete({
      where: {
        userId_collectionId: {
          userId,
          collectionId,
        },
      },
    });
    await prisma.collection.update({
      where: { id: collectionId },
      data: {
        bookmarks: { decrement: 1 },
      },
    });
  } else {
    await prisma.bookmarkedColl.create({
      data: {
        userId,
        collectionId,
      },
    });
    await prisma.collection.update({
      where: { id: collectionId },
      data: {
        bookmarks: { increment: 1 },
      },
    });
  }
}

export async function createCollection(coll: {
  title: string;
  description: string;
  visibility: string;
  wordcloudIds: number[];
  trendingWords: string;
  owner: string;
  userId: number;
  }) {
  // console.log(`given cloud data: ${JSON.stringify(coll, null, 2)}`);
  let vis: VisibilityType = 'PRIVATE';
  if (coll.visibility === 'RESTRICTED') {
    vis = 'RESTRICTED';
  } else if (coll.visibility === 'PUBLIC') {
    vis = 'PUBLIC';
  }
  const trendwords: string[] = coll.trendingWords.trim().toUpperCase().split(' ').filter((str) => str.trim().length > 0)

  const collection = await prisma.collection.create({
    data: {
      title: coll.title,
      description: coll.description,
      visibility: vis,
      dataset: {
        create: coll.wordcloudIds.map((id) => ({
          wordcloud: {
            connect: { id: id }
          }
        }))
      },
      trendingWords: trendwords,
      
      displayColorHue: Math.floor(Math.random() * (359 - 0 + 1)),
      displayColorSat: Math.floor(Math.random() * (100 - 80 + 1) + 80),
      displayColorLit: Math.floor(Math.random() * (70 - 50 + 1) + 50),

      owner: coll.owner,
      userId: coll.userId,
    }
  });

  redirect(`/analyze/${collection.id}`)
}

export async function editCollection(coll: {
  id: number;
  title: string;
  description: string;
  visibility: string;
  trendingWords: string;
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
  }) {
  // console.log(`given cloud data: ${JSON.stringify(coll, null, 2)}`);
   let vis: VisibilityType = 'PRIVATE';
  if (coll.visibility === 'RESTRICTED') {
    vis = 'RESTRICTED';
  } else if (coll.visibility === 'PUBLIC') {
    vis = 'PUBLIC';
  }
  const trendwords: string[] = coll.trendingWords.trim().toUpperCase().split(' ').filter((str) => str.trim().length > 0)

  await prisma.collection.update({
    where: { id: coll.id},
    data: {
      title: coll.title,
      description: coll.description,
      visibility: vis,
      trendingWords: trendwords,

      displayColorHue: coll.displayColorHue,
      displayColorSat: coll.displayColorSat,
      displayColorLit: coll.displayColorLit,

      displayIcon: coll.displayIcon,
    }
  })
}

export async function deleteCollection(id: number) {
  await prisma.collection.delete({
    where: { id },
  });
  redirect('/myprofile');
}

export async function incrementCollectionViews(id: number) {
  await prisma.collection.update({
    where: { id },
    data: {
      views: { increment: 1 }
    },
  });
}

export async function revalidatepage(pagepath: string) {
  revalidatePath(pagepath);
}

export async function recordWordCloudView(userId: number, wordcloudId: number) {
  await prisma.$transaction(async (tx) => {
    // 1. Insert or bump timestamp (@updatedAt refreshes viewedAt automatically)
    await tx.viewedWC.upsert({
      where: {
        userId_wordcloudId: { userId, wordcloudId },
      },
      update: { viewedAt: new Date() }, // @updatedAt still updates viewedAt on an empty update
      create: {
        userId,
        wordcloudId,
      },
    });

    // 2. Get the top 10 most recent wordcloudIds for this user
    const recentViews = await tx.viewedWC.findMany({
      where: { userId },
      orderBy: { viewedAt: 'desc' },
      take: 10,
      select: { wordcloudId: true },
    });

    // 3. Delete any older entries for this user
    await tx.viewedWC.deleteMany({
      where: {
        userId,
        wordcloudId: {
          notIn: recentViews.map((v) => v.wordcloudId),
        },
      },
    });
  });
}


export async function recordCollectionView(userId: number, collectionId: number) {
  await prisma.$transaction(async (tx) => {
    // 1. Insert or bump timestamp (@updatedAt refreshes viewedAt automatically)
    await tx.viewedColl.upsert({
      where: {
        userId_collectionId: { userId, collectionId },
      },
      update: { viewedAt: new Date() }, // @updatedAt still updates viewedAt on an empty update
      create: {
        userId,
        collectionId,
      },
    });
    // 2. Get the top 10 most recent wordcloudIds for this user
    const recentViews = await tx.viewedColl.findMany({
      where: { userId },
      orderBy: { viewedAt: 'desc' },
      take: 10,
      select: { collectionId: true },
    });
    // 3. Delete any older entries for this user
    await tx.viewedColl.deleteMany({
      where: {
        userId,
        collectionId: {
          notIn: recentViews.map((v) => v.collectionId),
        },
      },
    });
  });
}

// Reports
export async function submitContentReport(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    return {
      success: false,
      message: 'You must be logged in to submit a report.',
    };
  }

  const hasWordcloudId = formData.has('wordcloudId');
  const hasCollectionId = formData.has('collectionId');

  if (hasWordcloudId === hasCollectionId) {
    return {
      success: false,
      message: 'Invalid report target.',
    };
  }

  const wordcloudId = hasWordcloudId
    ? Number(formData.get('wordcloudId'))
    : undefined;

  const collectionId = hasCollectionId
    ? Number(formData.get('collectionId'))
    : undefined;

  const reason = String(formData.get('reason') || '').trim();
  const comment = String(formData.get('comment') || '').trim();

  const allowedReasons = [
    'Inappropriate content',
    'Harassment or hateful content',
    'Spam or misleading content',
    'Copyright violation',
    'Other',
  ];

  const contentId = wordcloudId ?? collectionId;

  if (!Number.isInteger(contentId) || contentId! <= 0) {
    return {
      success: false,
      message: 'Invalid report target.',
    };
  }

  if (!allowedReasons.includes(reason)) {
    return {
      success: false,
      message: 'Please select a valid report reason.',
    };
  }

  if (!comment || comment.length > 2000) {
    return {
      success: false,
      message: 'Please provide a comment of up to 2000 characters.',
    };
  }

  let ownerId: number;

  if (wordcloudId !== undefined) {
    const wordcloud = await prisma.wordCloud.findUnique({
      where: { id: wordcloudId },
      select: { id: true, creatorId: true },
    });

    if (!wordcloud) {
      return {
        success: false,
        message: 'Territory not found.',
      };
    }

    if (wordcloud.creatorId === Number(session.user.id)) {
      return {
        success: false,
        message: 'You cannot report your own Territory.',
      };
    }

    ownerId = wordcloud.creatorId;

    await prisma.report.create({
      data: {
        wordcloudId,
        userId: ownerId,
        reporterId: Number(session.user.id),
        context: 'Territory report',
        reason,
        comment,
      },
    });
  } else {
    const collection = await prisma.collection.findUnique({
      where: { id: collectionId! },
      select: { id: true, userId: true },
    });

    if (!collection) {
      return {
        success: false,
        message: 'Collection not found.',
      };
    }

    if (collection.userId === Number(session.user.id)) {
      return {
        success: false,
        message: 'You cannot report your own Collection.',
      };
    }

    ownerId = collection.userId;

    await prisma.report.create({
      data: {
        collectionId,
        userId: ownerId,
        reporterId: Number(session.user.id),
        context: 'Collection report',
        reason,
        comment,
      },
    });
  }

  revalidatePath('/admin/reports');

  return {
    success: true,
    message: 'Your report has been submitted.',
  };
}

// Admin report and ban functions
export async function addReportComment(formData: FormData) {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: {
        email: string;
        id: string;
        name: string;
        role?: string;
        privilege?: string;
      };
    } | null,
  );

  const reportId = Number(formData.get('reportId'));
  const comment = String(formData.get('comment') || '').trim();

  if (!Number.isInteger(reportId) || reportId <= 0 || !comment) {
    return;
  }

  if (!session?.user?.email || !session?.user?.id) {
    return;
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  if (!report) return;

  await prisma.comment.create({
    data: {
      owner: session.user.email,
      userId: Number(session.user.id),
      comment,
      reportId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/admin/reports');
}

export async function banUser(formData: FormData) {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: {
        email: string;
        id: string;
        name: string;
        role?: string;
        privilege?: string;
      };
    } | null,
  );

  const userId = Number(formData.get('userId'));
  const reason = String(formData.get('reason') || '').trim();

  if (!Number.isInteger(userId) || userId <= 0 || !reason) {
    return;
  }

  if (!session?.user?.id || !session.user.email) return;

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!targetUser || targetUser.role === 'ADMIN') return;
  if (targetUser.id === Number(session.user.id)) return;
  if (targetUser.privilege === UserPrivileges.BANNED) return;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        previousPrivilege: targetUser.privilege,
        privilege: UserPrivileges.BANNED,
        banReason: reason,
      },
    }),
    prisma.report.create({
      data: {
        userId,
        reporterId: Number(session.user.id),
        context: 'Account ban',
        reason,
      },
    }),
  ]);

  revalidatePath('/admin');
}

export async function updateReportStatus(formData: FormData) {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: {
        email: string;
        id: string;
        name: string;
        role?: string;
        privilege?: string;
      };
    } | null,
  );

  const reportId = Number(formData.get('reportId'));
  const status = String(formData.get('status') || '');
  const comment = String(formData.get('comment') || '').trim();

  if (!Number.isInteger(reportId) || reportId <= 0) {
    return;
  }

  if (!Object.values(ReportStatus).includes(status as ReportStatus)) {
    return;
  }

  const adminEmail = session?.user?.email;
  const adminId = session?.user?.id;

  if (!adminEmail || !adminId) {
    return;
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  if (!report || report.status === ReportStatus.RESOLVED) {
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.report.update({
      where: { id: reportId },
      data: {
        status: status as ReportStatus,
      },
    });

    if (comment) {
      await tx.comment.create({
        data: {
          owner: adminEmail,
          userId: Number(adminId),
          comment,
          reportId,
          reportStatus:
            status === ReportStatus.REVIEWED ||
            status === ReportStatus.RESOLVED
              ? (status as ReportStatus)
              : null,
        },
      });
    }
  });

  revalidatePath('/admin');
  revalidatePath('/admin/reports');
}

export async function unbanUser(formData: FormData) {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: {
        email: string;
        id: string;
        name: string;
        role?: string;
        privilege?: string;
      };
    } | null,
  );

  const userId = Number(formData.get('userId'));

  if (!Number.isInteger(userId) || userId <= 0) {
    return;
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!targetUser || targetUser.privilege !== UserPrivileges.BANNED) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      privilege: targetUser.previousPrivilege ?? UserPrivileges.FULL,
      previousPrivilege: null,
      banReason: null,
    },
  });

  revalidatePath('/admin');
}

// Update a user's privilege from the admin page
export async function updateUserPrivilege(formData: FormData) {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );

  if (!session?.user?.id || !session?.user?.email) {
    throw new Error('You must be an admin to update user privileges.');
  }

  const userId = Number(formData.get('userId'));
  const requestedPrivilege = String(formData.get('privilege') || '');
  const reason = String(formData.get('reason') || '').trim();
  const adminId = Number(session.user.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error('Invalid user ID.');
  }

  if (!Object.values(UserPrivileges).includes(requestedPrivilege as UserPrivileges)) {
    throw new Error('Invalid privilege.');
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      privilege: true,
      previousPrivilege: true,
    },
  });

  if (!targetUser) {
    throw new Error('User not found.');
  }

  if (targetUser.role === 'ADMIN') {
    throw new Error('Admin privileges cannot be changed.');
  }

  if (targetUser.id === adminId) {
    throw new Error('You cannot change your own privileges.');
  }

  if (targetUser.privilege === requestedPrivilege) {
    throw new Error('The user already has this privilege.');
  }

  if (requestedPrivilege !== UserPrivileges.FULL && !reason) {
    throw new Error('A reason is required when restricting a user.');
  }

  let newPrivilege = requestedPrivilege as UserPrivileges;
  let previousPrivilege = targetUser.previousPrivilege;

  if (newPrivilege === UserPrivileges.BANNED) {
    previousPrivilege = targetUser.privilege;
  } else if (
    newPrivilege === UserPrivileges.FULL &&
    targetUser.privilege === UserPrivileges.BANNED
  ) {
    newPrivilege = targetUser.previousPrivilege ?? UserPrivileges.FULL;
    previousPrivilege = null;
  } else {
    previousPrivilege = null;
  }

  const context = `Privilege change: ${targetUser.privilege} to ${newPrivilege}`;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        privilege: newPrivilege,
        previousPrivilege,
        banReason: newPrivilege === UserPrivileges.BANNED ? reason : null,
      },
    }),
    prisma.report.create({
      data: {
        userId: targetUser.id,
        reporterId: adminId,
        context,
        reason: reason || 'Privilege restored to full access.',
      },
    }),
  ]);

  revalidatePath('/admin');
  revalidatePath('/admin/reports');

  return newPrivilege;
}

export async function DeletionMultipleSpaces( wcIds: number[], collIds: number[]) {
  await prisma.wordCloud.deleteMany({
    where: {
      id: { in: wcIds }
    }
  })

  await prisma.wordCloud.deleteMany({
    where: {
      id: { in: collIds }
    }
  })
}
