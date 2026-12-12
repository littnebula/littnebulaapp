import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import { Card, Container } from 'react-bootstrap';
import MultiTxtUploader from '@/components/FileInputForm';
import MultiDeleteSpaces, { Space } from '@/components/MultiDeleteSpacesForm';
import { prisma } from '@/lib/prisma';

const AddWordCloudsByFilepage = async () => {
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const currentUser = session?.user?.email || '';
  const currentUserId = session?.user?.id || '';
  
  const ownedSpaces: Space[] = []
  const wordclouds = await prisma.wordCloud.findMany({
    where: { creatorId: +currentUserId }
  })
  wordclouds.forEach((wc) => {
    ownedSpaces.push({idx: ownedSpaces.length, id: wc.id, title: wc.title, type: 'wordcloud'})
  })
  const collections = await prisma.collection.findMany({
    where: { userId: +currentUserId }
  })
  collections.forEach((col) => {
    ownedSpaces.push({idx: ownedSpaces.length, id: col.id, title: col.title, type: 'collection'})
  })



  return (
    <main>
      <Container className='my-4'>
        <Card className='darkcard2 py-4'>
          <h1 className="text-center">Nubes Tuas Forma, Astra Tua Fac</h1>
        </Card>
      </Container>
      <Container className='my-6 p-6' style={{marginTop: '20px', marginBottom: '20px'}}>
        <Card 
        className='darkcard1 p-8'
        >
          <MultiTxtUploader 
          userEmail={currentUser}
          userId={+currentUserId}
          />
        </Card>
        <Card
        className='darkcard1 p-8 my-1'
        >
          <MultiDeleteSpaces spaceset={ownedSpaces}/>
        </Card>
      </Container>
    </main>
  );
};

export default AddWordCloudsByFilepage;
