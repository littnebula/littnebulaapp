import { loggedInProtectedPage } from '@/lib/page-protection';
import AddWordCloudForm from '@/components/AddWordCloudForm';
import { auth } from '@/lib/auth';
import { Card, Container, Row } from 'react-bootstrap';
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
      <Container className='m-8 p-8'>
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
