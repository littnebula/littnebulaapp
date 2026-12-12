'use client';

import { Collection, WordCloud } from "@prisma/client";
import Link from "next/link";
import { Card, Col, Nav, Row, TabContainer, TabContent, TabPane } from "react-bootstrap";
import PaginateSpaces from "./PaginateSpaces";

const UserDashboard = ({
  ownedwc,
  bookmarkedwc,
  recentwc,
  sharedwc,
  ownedcoll,
  bookmarkedcoll,
  recentcoll,
  sharedcoll,
  currentUserId
}: {
  ownedwc: WordCloud[],
  bookmarkedwc: WordCloud[],
  recentwc: WordCloud[],
  sharedwc: WordCloud[],
  ownedcoll: Collection[],
  bookmarkedcoll: Collection[],
  recentcoll: Collection[],
  sharedcoll: Collection[],
  currentUserId: number
}) => {
  return (
    <Card className="px-4 py-2 darkcard1">
      <TabContainer defaultActiveKey="owned">
        <Row className="py-2">
          <Col xs='auto'>
            <Link
              href='/add'
              className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
              style={{
                background: `linear-gradient(240deg, #0040ff, #0010296c)`,
                borderColor: '#00ccff',
              }}
            >
              <h5>Embark on New Voyage</h5>
            </Link>
          </Col>
          {((ownedwc.length + bookmarkedwc.length) > 1) && (
            <Col xs='auto'>
              <Link
                href='/addCollection'
                className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                style={{
                  background: `linear-gradient(140deg, #ff6a00, #2902006c)`,
                  borderColor: '#ffae00',
                }}
              >
                <h5>Organize a New Cluster</h5>
              </Link>
            </Col>
          )}
          <Col xs="auto" className="ms-auto">
            <Link
              href='/addByFiles'
              className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
              style={{
                background: `linear-gradient(180deg, #c800ff, #05004f6c)`,
                borderColor: '#b300ff',
              }}
            >
              <h5>Govern My Nebula</h5>
            </Link>
          </Col>
        </Row>
        <hr />
        <h2 className="px-2">
          Accessible Sectors
        </h2>
        <Nav variant="pills" justify className="gray-pills w-100">
          <Nav.Item>
            <Nav.Link eventKey="owned">Owned</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="bookmarked">Marked</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="shared">Shared</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="recent">Recent</Nav.Link>
          </Nav.Item>
        </Nav>
        <Row className="py-2 min-vh-100">
          <Col className="justify-content-center">
            <TabContent>
              <TabPane eventKey="owned">
                <PaginateSpaces
                  wordclouds={ownedwc}
                  collections={ownedcoll}
                  bottomTravelBar={false}
                  currentUserId={currentUserId}
                />
              </TabPane>
              <TabPane eventKey="bookmarked">
                <PaginateSpaces
                  wordclouds={bookmarkedwc}
                  collections={bookmarkedcoll}
                  bottomTravelBar={false}
                  currentUserId={currentUserId}
                />
              </TabPane>
              <TabPane eventKey="recent">
                <PaginateSpaces
                  wordclouds={recentwc}
                  collections={recentcoll}
                  bottomTravelBar={false}
                  currentUserId={currentUserId}
                />
              </TabPane>
              <TabPane eventKey="shared">
                <PaginateSpaces
                  wordclouds={sharedwc}
                  collections={sharedcoll}
                  bottomTravelBar={false}
                  currentUserId={currentUserId}
                />
              </TabPane>
            </TabContent>
          </Col>
        </Row>
      </TabContainer>
    </Card>
  );
};

export default UserDashboard;
