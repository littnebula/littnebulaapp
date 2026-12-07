'use client';

import { Word } from "@prisma/client";
import { useState } from "react";
import { Card, Col, Container, Row, Table } from "react-bootstrap";

const WordPaginate = ({words, sourceTotal}: {words: Word[], sourceTotal: number}) => {
  const [perpagelimit, setPPL] = useState<number>(10);
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(perpagelimit);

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
            <option value="10">10 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
            <option value="100">100 per page</option>
          </select>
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