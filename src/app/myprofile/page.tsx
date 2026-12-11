import { Card, Col, Container, Row } from 'react-bootstrap';
import { prisma } from '@/lib/prisma';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import UserDashboard from '@/components/UserDashboard';
import UserProfileLink from '@/components/UserProfileLink';
import { notFound } from 'next/navigation';

/** Render a list of stuff for the logged in user. */
const ListPage = async () => {
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );

  const owner = (session && session.user && session.user.email) || '';
  const ownerId: number = +(session?.user?.id || 0);

  const userdata = await prisma.user.findUnique({
    where: { id: ownerId },
  });

  if (!userdata) {
    return notFound();
  }

  const ownedwc = await prisma.wordCloud.findMany({
    where: { owner },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const markedwc = await prisma.bookmarkedWC.findMany({
    where: { userId: ownerId },
    orderBy: {
      createdAt: 'desc',
    },
    include: { wordcloud: true },
  });

  const recentwc = await prisma.viewedWC.findMany({
    where: { userId: ownerId },
    orderBy: { viewedAt: 'desc' },
    take: 10,
    include: { wordcloud: true },
  });

  const sharedwc = await prisma.wordCloud.findMany({
    where: {
      editors: {
        has: userdata.email,
      },
    },
  });

  const ownedcoll = await prisma.collection.findMany({
    where: { userId: ownerId },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const markedcoll = await prisma.bookmarkedColl.findMany({
    where: { userId: ownerId },
    orderBy: {
      createdAt: 'desc',
    },
    include: { collection: true },
  });

  const recentcoll = await prisma.viewedColl.findMany({
    where: { userId: ownerId },
    orderBy: { viewedAt: 'desc' },
    take: 10,
    include: { collection: true },
  });

  const sharedcoll = await prisma.collection.findMany({
    where: {
      editors: {
        has: userdata.email,
      },
    },
  });

  return (
    <main>
      <Container id="list" fluid className="py-3 h-fit">
        <Card className="p-2 darkcard1">
          <Row className="justify-content-between align-items-center">
            <Col xs="auto">
              <h2>My Dashboard</h2>
            </Col>
            <Col xs="auto">
              <UserProfileLink userData={userdata} />
            </Col>
          </Row>
        </Card>

        <UserDashboard
          ownedwc={ownedwc}
          bookmarkedwc={markedwc.map((bkm) => bkm.wordcloud)}
          recentwc={recentwc.map((rwc) => rwc.wordcloud)}
          sharedwc={sharedwc}
          ownedcoll={ownedcoll}
          bookmarkedcoll={markedcoll.map((bkm) => bkm.collection)}
          recentcoll={recentcoll.map((rcl) => rcl.collection)}
          sharedcoll={sharedcoll}
          currentUserId={ownerId}
        />
      </Container>
    </main>
  );
};

export default ListPage;
