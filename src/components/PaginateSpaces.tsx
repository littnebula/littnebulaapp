'use client';

import { Collection, WordCloud } from "@prisma/client";
import { ReactNode, useState } from "react";
import { Card, Col, Container, Row } from "react-bootstrap";
import CollectionCard from "./CollectionCard";
import WordCloudCard from "./WordCloudCard";

const PaginateSpaces = ({
  wordclouds,
  collections,
  topTravelBar = true,
  bottomTravelBar = true,
  currentUserId,
}: {
  wordclouds: WordCloud[],
  collections: Collection[],
  topTravelBar?: boolean,
  bottomTravelBar?: boolean,
  currentUserId: number,
}) => {
  const [perpagelimit, setPPL] = useState<number>(12);
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(perpagelimit);
  const [showClouds, setShowClouds] = useState<boolean>(true);

  const incrementPage = (sidx: number, eidx: number, increment: boolean) => {
    if (increment) {
      if ((sidx + perpagelimit) < (showClouds ? wordclouds.length : collections.length)) {
        setStartIndex(sidx + perpagelimit);
        setEndIndex(eidx + perpagelimit);
      }
    } else {
      if ((sidx - perpagelimit) >= 0) {
        setStartIndex(sidx - perpagelimit);
        setEndIndex(eidx - perpagelimit);
      } else {
        setStartIndex(sidx - sidx);
        setEndIndex(eidx - sidx);
      }
    }
  };

  const reachPageEnds = (start: boolean) => {
    if (start) {
      setStartIndex(0);
      setEndIndex(perpagelimit);
    } else {
      setStartIndex((showClouds ? wordclouds.length : collections.length) - perpagelimit);
      setEndIndex(showClouds ? wordclouds.length : collections.length);
    }
  };

  const updatePerPageLimit = (value: string | null) => {
    if (value) {
      setPPL(+value);
      setStartIndex(startIndex);
      setEndIndex(startIndex + (+value));
    }
  };

  const handleToggle = () => {
    setShowClouds(!showClouds);
    reachPageEnds(true);
  };

  const traversalCtrls = (
    <Row>
      <Col className="col-auto">
        <button
          type="button"
          onClick={() => reachPageEnds(true)}
          className="btn darkbutton1 text-light"
        >
          {"<<"}
        </button>
      </Col>
      <Col>
        <button
          type="button"
          onClick={() => incrementPage(startIndex, endIndex, false)}
          className="btn darkbutton1 text-light"
        >
          {'<'}
        </button>
      </Col>

      <Col className="d-flex justify-content-center">
        <select
          value={perpagelimit}
          onChange={(e) => updatePerPageLimit(e.target.value)}
          className="form-select bg-dark text-white border-secondary w-auto custom-select-dark"
          aria-label="Items per page"
        >
          <option value="12">12 per page</option>
          <option value="18">18 per page</option>
          <option value="30">30 per page</option>
        </select>
        <button
          onClick={handleToggle}
          aria-label={showClouds ? 'Territories' : 'Clusters'}
          className="btn bg-dark text-light p-2 border-secondary rounded-full"
          style={{ width: '100px', fontSize: '14px' }}
        >
          {showClouds ? 'Territories' : 'Clusters'}
        </button>
      </Col>

      <Col className="d-flex justify-content-end">
        <button
          type="button"
          onClick={() => incrementPage(startIndex, endIndex, true)}
          className="btn darkbutton1 text-light"
        >
          {'>'}
        </button>
      </Col>
      <Col className="col-auto">
        <button
          type="button"
          onClick={() => reachPageEnds(false)}
          className="btn darkbutton1 text-light"
        >
          {">>"}
        </button>
      </Col>
    </Row>
  );

  let displaySet: ReactNode;

  if (showClouds) {
    displaySet = (
      <Row id="ownedcollrow">
        {wordclouds.slice(startIndex, endIndex).map((wc) => (
          <Col md={6} lg={4} key={wc.id} className="mb-3">
            <WordCloudCard
              wc={wc}
              currentUserId={currentUserId}
            />
          </Col>
        ))}
      </Row>
    );
  } else {
    displaySet = (
      <Row id="ownedcollrow">
        {collections.slice(startIndex, endIndex).map((coll) => (
          <Col md={6} lg={4} key={coll.id} className="mb-3">
            <CollectionCard
              coll={coll}
              currentUserId={currentUserId}
            />
          </Col>
        ))}
      </Row>
    );
  }

  return (
    <Container fluid>
      <Card id="darkcard1" className="p-3">
        {topTravelBar && traversalCtrls}
        <Row className="py-2"></Row>
        {displaySet}
        {bottomTravelBar && traversalCtrls}
      </Card>
    </Container>
  );
};

export default PaginateSpaces;
