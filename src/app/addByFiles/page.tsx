import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import { Card, Container } from 'react-bootstrap';
import MultiTxtUploader from '@/components/FileInputForm';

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
  // console.log(session)
  return (
    <main>
      <Container className='my-6 p-6' style={{marginTop: '50px', marginBottom: '50px'}}>
        <Card 
        className='darkcard1 p-8'
        >
          <MultiTxtUploader 
          userEmail={currentUser}
          userId={+currentUserId}
          />
        </Card>
      </Container>
    </main>
  );
};

export default AddWordCloudsByFilepage;
