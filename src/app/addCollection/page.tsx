import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import AddCollectionForm from '@/components/AddCollectionForm';
import { prisma } from '@/lib/prisma';

const AddCollection = async () => {
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const owner = (session && session.user && session.user.email) || '';
  const currentUserId: number = +(session?.user?.id || '0');
  const ownedwc = await prisma.wordCloud.findMany({
    where: {
      owner,
    },
  });
  const markedwc = await prisma.bookmarkedWC.findMany({
    where: {
      userId: currentUserId
    },
    include: {
      wordcloud: true,
    }
  })
  // console.log(session)
  return (
    <main>
      <AddCollectionForm 
      wc={Array.from(new Set([...ownedwc,...markedwc.map((item) => item.wordcloud)]))}/>
    </main>
  );
};

export default AddCollection;
