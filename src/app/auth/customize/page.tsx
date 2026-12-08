import { notFound } from 'next/navigation';
import { User } from '@prisma/client';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { Container, Row } from 'react-bootstrap';
import EditUserColorIconForm from '@/components/EditUserColorIconsForm';


export default async function EditUserColorIcon() {
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const userID: number = +(session?.user?.id || '');
  const userData: User | null = await prisma.user.findUnique({
    where: {
      id: userID,
    },
  });
  if (!userData) {
    return notFound();
  }
  
  return (
    <main>
      <Container className='p-2'>
        <Row>
          <EditUserColorIconForm userData={userData} />
        </Row>
      </Container>
    </main>
  );
}
