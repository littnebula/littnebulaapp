import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { Container, Row, Col, Card, Badge } from 'react-bootstrap';
import Link from 'next/link';
import WordCloudCard from '@/components/WordCloudCard';

type Props = {
  id: number;
};

const UserProfileDetails = async ({ id }: Props) => {
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const session = await auth();
  const isAdmin = session?.user?.role === 'ADMIN';
  const currentUserId = session?.user?.id
    ? Number(session.user.id)
    : null;

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      ownedWC: {
        where: {
          ...(isAdmin ? {} : { visibility: 'PUBLIC' }),
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <main>
      <Container className="py-3">
        <Card
          className="mb-4 text-light"
          style={{
            backgroundColor: `hsla(${user.displayColorHue},${user.displayColorSat * 0.7}%,${user.displayColorLit * 0.3}%, 70%)`,
            borderColor: `hsl(${user.displayColorHue} ${user.displayColorSat}% ${user.displayColorLit}%)`,
            borderWidth: '2px'
          }}
        >
          <div className="card-body">
            <h4>{user.email}</h4>
            <p>
              Role: <Badge bg="secondary">{user.role}</Badge>
            </p>
            <p className="mb-0">
              {isAdmin ? 'All Word Clouds' : 'Public Word Clouds'}: {user.ownedWC.length}
            </p>
          </div>
        </Card>

        <h3>{isAdmin ? 'All Word Clouds' : 'Public Word Clouds'}</h3>

        {user.ownedWC.length > 0 ? (
          <Row>
            {user.ownedWC.map((wordcloud) => (
              <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                <WordCloudCard
                  wc={wordcloud}
                  currentUserId={currentUserId}
                />
              </Col>
            ))}
          </Row>
        ) : (
          <p>
            {isAdmin
              ? 'This user has no word clouds.'
              : 'This user has no public word clouds.'}
          </p>
        )}

        <Link
          href="/search"
          className="btn text-light shadow mt-3"
          style={{
            backgroundColor: 'rgba(52, 58, 64, 0.9)',
            border: '1px solid #6c757d',
          }}
        >
          Back to Search
        </Link>
      </Container>
    </main>
  );
};

export default UserProfileDetails;
