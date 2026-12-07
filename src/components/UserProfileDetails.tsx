import { prisma } from '@/lib/prisma';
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

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      ownedWC: {
        where: {
          visibility: 'PUBLIC',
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
            backgroundColor: `hsla(${user.displayColorHue},${user.displayColorSat *0.7}%,${user.displayColorLit *0.3}%, 70%)`,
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
              Public Word Clouds: {user.ownedWC.length}
            </p>
          </div>
        </Card>

        <h3>Public Word Clouds</h3>

        {user.ownedWC.length > 0 ? (
          <Row>
            {user.ownedWC.map((wordcloud) => (
              <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                <WordCloudCard
                  id={wordcloud.id}
                  title={wordcloud.title}
                  description={wordcloud.description}
                  owner={user.email}
                  views={wordcloud.views}
                  bookmarks={wordcloud.bookmarks}
                  language={wordcloud.language}
                  tags={wordcloud.tags}
                  displayColorHue={wordcloud.displayColorHue}
                  displayColorSat={wordcloud.displayColorSat}
                  displayColorLit={wordcloud.displayColorLit}
                  displayIcon={wordcloud.displayIcon}
                />
              </Col>
            ))}
          </Row>
        ) : (
          <p>This user has no public word clouds.</p>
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
