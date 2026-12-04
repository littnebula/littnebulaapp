'use client';

import { Collection, WordCloud } from "@prisma/client";
import Link from "next/link";
import { Card, Col, Container, Nav, Row, TabContainer, TabContent, TabPane } from "react-bootstrap";
import { truncateString } from "./WordcloudViewingLink";
import WordCloudCard from "@/components/WordCloudCard";
import CollectionCard from "./CollectionCard";

const UserDashboard = ({
    ownedwc, 
    bookmarkedwc, 
    recentwc,
    ownedcoll,
    }: {
    ownedwc: WordCloud[], 
    bookmarkedwc: WordCloud[],
    recentwc: WordCloud[],
    ownedcoll: Collection[],
  }) => {
  return (
    <TabContainer defaultActiveKey="owned">
      <Container fluid className="h-fit">
        <Row className="min-vh-100">
          <Col className="col-4 d-flex justify-content-center">
            <Card id="darkcard1" className="p-4">
                <Nav variant="pills" className="gray-pills">
                <Container>
                    <h2>My Dashboard</h2>
                </Container>
                <Container className='d-flex justify-content-center'>
                    <Link
                        href='/add'
                        className="btn btn-primary btn-lg my-2"
                        style={{
                            backgroundColor: 'rgba(0, 65, 130, 0.9)',
                            border: '1px solid #0399de',
                        }}
                    >
                    <h5>Embark on New Voyage</h5>
                    </Link>
                </Container>
                {((ownedwc.length + bookmarkedwc.length) > 1) && (<Container className='d-flex justify-content-center'>
                    <Link 
                        href='/addCollection' 
                        className="btn btn-success btn-lg my-2"
                        style={{
                            backgroundColor: 'rgba(130, 65, 0, 0.9)',
                            border: '1px solid #ff9100',
                        }}
                        >
                    <h5>Organize a New Cluster</h5>
                    </Link>
                </Container>)}
                
                <Container>
                    <Nav.Link eventKey="owned">Owned Territories</Nav.Link>
                </Container>
                <Container>
                    <Nav.Link eventKey="bookmarked">Marked Territories</Nav.Link>
                </Container>
                {/* <Nav.Link eventKey="shared">Shard Territories</Nav.Link> */}
                <Container>
                    <Nav.Link eventKey="recent">Recent Territories</Nav.Link>
                </Container>
                <Container>
                    <Nav.Link id="ownedcollectionnavlink" eventKey="ownedcollections">Owned Clusters</Nav.Link>
                </Container>
                </Nav>
            </Card>
          </Col>
          <Col className="justify-content-center">
            <Card id="darkcard1" className="p-4 w-100">
            <TabContent>
            <TabPane eventKey="owned">
                <Row>
                {ownedwc.map((wordcloud) => (
                    <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                    <WordCloudCard
                        id={wordcloud.id}
                        title={truncateString(wordcloud.title, 32)}
                        description={truncateString(wordcloud.description, 32)}
                        owner={wordcloud.owner}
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
            </TabPane>
            <TabPane eventKey="bookmarked">
                <Row>
                {bookmarkedwc.map((wordcloud) => (
                    <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                    <WordCloudCard
                        id={wordcloud.id}
                        title={truncateString(wordcloud.title, 32)}
                        description={truncateString(wordcloud.description, 32)}
                        owner={wordcloud.owner}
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
            </TabPane>
            <TabPane eventKey="recent">
                <Row>
                {recentwc.map((wordcloud) => (
                    <Col md={6} lg={4} key={wordcloud.id} className="mb-3">
                    <WordCloudCard
                        id={wordcloud.id}
                        title={truncateString(wordcloud.title, 32)}
                        description={truncateString(wordcloud.description, 32)}
                        owner={wordcloud.owner}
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
            </TabPane>
            <TabPane eventKey="ownedcollections">
                <Row id="ownedcollrow">
                {ownedcoll.map((collection) => (
                  <Col md={6} lg={4} key={collection.id} className="mb-3">
                    <CollectionCard 
                    id={collection.id}
                    title={truncateString(collection.title, 32)}
                    description={truncateString(collection.description, 32)}
                    owner={collection.owner}
                    displayColorHue={collection.displayColorHue}
                    displayColorSat={collection.displayColorSat}
                    displayColorLit={collection.displayColorLit}
                    displayIcon={collection.displayIcon}
                    />
                  </Col>
                ))}
                </Row>
            </TabPane>
            </TabContent>
            </Card>
          </Col>
        </Row>
      </Container>
    </TabContainer>
  ) 
}

export default UserDashboard;
