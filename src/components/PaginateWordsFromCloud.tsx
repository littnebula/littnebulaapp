'use client';

import { Word } from "@prisma/client";
import { useState } from "react";
import { Button, Card, Col, Container, Dropdown, DropdownButton, Row, Table } from "react-bootstrap";

const WordPaginate = ({words, sourceTotal}: {words: Word[], sourceTotal: number}) => {
  // const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [perpagelimit, setPPL] = useState<number>(25);
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(perpagelimit);
  // const collapsedRowsCount: number = 5;

  const incrementPage = (sidx: number, eidx: number, increment: boolean) => {
    if (increment) {
      if ((sidx + perpagelimit) < words.length) {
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
      setEndIndex(perpagelimit)
    } else {
      setStartIndex(words.length -perpagelimit);
      setEndIndex(words.length)
    }
  }

  const updatePerPageLimit = (value: string | null) => {
    if (value) {
      setPPL(+value);
      setStartIndex(startIndex);
      setEndIndex(startIndex +(+value))
    }
  };

  const traversalCtrls = (
      <Row>
        <Col className="col-auto">
          <Button
            type="button"
            onClick={() => reachPageEnds(true)}
            className="darkbutton1"
          >
          {"<<"}
          </Button>
        </Col>
        <Col>
          <Button
            type="button"
            onClick={() => incrementPage(startIndex, endIndex, false)}
            className="darkbutton1"
          >
          Prev ({startIndex +1})
          </Button>
        </Col>
        
        <Col className="d-flex justify-content-center">
          <DropdownButton
            title={`${perpagelimit} per page`}
            onSelect={updatePerPageLimit}
            defaultValue='25'
            variant="dark"
            menuVariant="dark"
          >
            <Dropdown.Item eventKey="10" className="bg-dark">10</Dropdown.Item>
            <Dropdown.Item eventKey="25">25</Dropdown.Item>
            <Dropdown.Item eventKey="50">50</Dropdown.Item>
            <Dropdown.Item eventKey="100">100</Dropdown.Item>
          </DropdownButton>
        </Col>
        
        <Col className="d-flex justify-content-end">
          <Button
            type="button"
            onClick={() => incrementPage(startIndex, endIndex, true)}
            className="darkbutton1"
          >
          Next ({Math.min(endIndex, words.length)})
          </Button>
        </Col>
        <Col className="col-auto">
          <Button
            type="button"
            onClick={() => reachPageEnds(false)}
            className="darkbutton1"
          >
          {">>"}
          </Button>
        </Col>
      </Row>
    )
  const slicedArray = words.slice(startIndex, endIndex);

  return (
    <Container className="p-3">
      <Card id="darkcard1" className="p-3">
        {traversalCtrls}
        <Row className="py-2"></Row>
        <Table striped bordered hover className="table-dark">
          <thead>
            <tr>
              <th style={{ width: "1%" }}></th>
              <th>Unique Word</th>
              <th className="text-start">Count</th>
              {(sourceTotal > 0) && (
                <th className="text-start">Frequency</th>
              )}
            </tr>
          </thead>
          <tbody>
            {slicedArray.map((w, idx) => (
              <tr key={w.text}>
                <td>{startIndex +idx +1}</td>
                <td>{w.text}</td>
                <td className="text-start">{w.value}</td>
                {(sourceTotal > 0) && (
                  <td className="text-start">{(w.value /sourceTotal * 100).toFixed(3)} %</td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
        {traversalCtrls}
      </Card>
    </Container>
)}

export default WordPaginate;