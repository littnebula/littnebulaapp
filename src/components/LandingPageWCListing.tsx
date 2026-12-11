import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { VisibilityType } from "@prisma/client";
import { Card, Col, Container, Row } from "react-bootstrap";
import WordCloudCard from "@/components/WordCloudCard";
import CollectionCard from "./CollectionCard";

const LandingPageListing = async () => {
  const session = await auth();
  const currentUserId = session?.user?.id
    ? Number(session.user.id)
    : null;

  const newestWordclouds = await prisma.wordCloud.findMany({
    where: {
      visibility: VisibilityType.PUBLIC
    },
    include: {
      creator: {
        select: { email: true }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 12,
  });

  const popularWorclouds = await prisma.wordCloud.findMany({
    where: {
      visibility: VisibilityType.PUBLIC
    },
    include: {
      creator: {
        select: { email: true }
      }
    },
    orderBy: {
      bookmarks: "desc"
    },
    take: 12,
  });

  const popularCollections = await prisma.collection.findMany({
    where: {
      visibility: VisibilityType.PUBLIC,
    },
    orderBy: {
      bookmarkedColl: {
        _count: 'desc',
      },
    },
    take: 12,
  });

  return (
    <Container className="container-fluid flex-column p-4">
      <Row className="py-2">
        <Card className="darkcard2 p-4 my-1">
          <h3 className="text-center">Recent Territories</h3>
          <Row className="py-2 g-4">
            {newestWordclouds.map((wordcloud) => (
              <Col md={6} lg={4} key={wordcloud.id} className="justify-content-center">
                <WordCloudCard
                  wc={wordcloud}
                  currentUserId={currentUserId}
                />
              </Col>
            ))}
          </Row>
        </Card>

        <Card className="darkcard2 p-4 my-1">
          <h3 className="text-center">Popular Territories</h3>
          <Row className="py-2">
            {popularWorclouds.map((wordcloud) => (
              <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                <WordCloudCard
                  wc={wordcloud}
                  currentUserId={currentUserId}
                />
              </Col>
            ))}
          </Row>
        </Card>

        <Card className="darkcard2 p-4 my-1">
          <h3 className="text-center">Popular Clusters</h3>
          <Row className="py-2">
            {popularCollections.map((collection) => (
              <Col md={6} lg={4} key={collection.id} className="mb-3">
                <CollectionCard
                  coll={collection}
                  currentUserId={currentUserId}
                />
              </Col>
            ))}
          </Row>
        </Card>
      </Row>
    </Container>
  );
};

export default LandingPageListing;
