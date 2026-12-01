'use client';
import { Card, Col, Container, Row } from 'react-bootstrap';

const LegalNotice = () => {
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row className='justify-content-center'>
        <Col className='col-sm-9'>
          <Card id='darkcard1'>
            <Card.Header>
              <h2>Legal Disclaimer For Use of LittNebula Application</h2>
            </Card.Header>
            <Card.Body>
              <hr/>
              <p>Word clouds generated on copyrighted materials are protected under <b>fair use</b>:</p>
              <p>Word clouds are created for the purposes of analysis and research of the source material.</p>
              <p>Word clouds do not represent or pose a meaningful substitution for those copyrighted works used to create them, 
                it is not feasible to parse the data stored in word clouds to reconstruct or replace the original works they were built from. 
              </p>
              <p>Word frequency data does not store the original positions of those words, 
                which is a meaningful aspect of the original work that is not retained in the final product nor is the source text, in its original state, accessible from Littnebula.
              </p>
              <p>Word clouds do not store or replicate the <b>“heart”</b> of the original works, due to the lack of an apparent narrative, storyline, or declaration in simple word frequency maps.
                Because word clouds cannot feasibly be used to replace or create a meaningful substitute for those original works it was built from, word clouds have a negligible effect on the market for those works.
              </p>
              <hr/>
              <p>In terms of case law, we find that our use of copyrighted materials to be similar in nature to how Google utilized copyrighted text</p>
              <p><b>(Authors Guild, Inc. v. Google, Inc. (2005–2016), which ruled that Google’s scanning of millions of copyrighted books to create a searchable index and display brief snippets was fair use)</b></p>
              <p>where our product functions as a tool for research and analysis rather than as a means of sharing and hosting actual literature.</p>
              <p>For Word Clouds (Territories) that contain copyrighted Materials inside the Description, Bibliography, Title, Tags, or Comments, LittNebula is protected under the safe harbor provision, 
                where copyright holders and or entities representing them can file reports directly to the LittNebula Staff for the removal of infringing content, 
                and LittNebula remains protected from legal liability, fines, and penalties so long as infringing material is removed when adequately notified.</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  </main>
)};

export default LegalNotice;