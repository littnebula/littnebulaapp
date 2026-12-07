'use client';
import { Collection, WordCloud } from "@prisma/client";
import Link from "next/link";
import { Card, Col, Container, Nav, Row, TabContainer, TabContent, TabPane } from "react-bootstrap";
import WordCloudCard from "@/components/WordCloudCard";
import CollectionCard from "./CollectionCard";
import { truncateString } from "@/lib/WordCloudActions";
import DynamicIcon from "./DynamicIconDisplay";

const UserDashboard = ({
    ownedwc, 
    bookmarkedwc, 
    recentwc,
    ownedcoll,
    bookmarkedcoll,
    recentcoll,
    }: {
    ownedwc: WordCloud[], 
    bookmarkedwc: WordCloud[],
    recentwc: WordCloud[],
    ownedcoll: Collection[],
    bookmarkedcoll: Collection[],
    recentcoll: Collection[],
  }) => {
  return (
    <Card className="px-4 py-2 darkcard1">
        <TabContainer defaultActiveKey="owned">
            <Row>
                <Col xs='auto'>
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
                </Col>
                {((ownedwc.length + bookmarkedwc.length) > 1) && (
                <Col xs='auto'>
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
                </Col>)}
            </Row>
            <Nav variant="pills" justify className="gray-pills w-100">
                <Nav.Item>
                    <Nav.Link eventKey="owned">Owned Sectors</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="bookmarked">Marked Sectors</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="Shared">Shared Sectors</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="recent">Recent Sectors</Nav.Link>
                </Nav.Item>
            </Nav>
            <Row className="min-vh-100">
            <Col className="justify-content-center">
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
            </Col>
            </Row>
        </TabContainer>
    </Card>
  ) 
}

export default UserDashboard;
