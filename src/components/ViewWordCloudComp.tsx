'use client';
import { Card, Col, Container, Nav, Row, TabContainer, TabContent, TabPane } from "react-bootstrap";
import { WordCloud, Word, Comment, CloudAnalytics } from "@prisma/client";
import WordCloudVisualizer from "./WordCloudVisualizer";
import { getFormattedData, getWordCloudAnalyticData, WCAnalytics } from "@/lib/WordCloudActions";
import AddCommentForm from "./AddCommentForm";
import CommentItem from "./CommentItem";
import WordPaginate from "./PaginateWordsFromCloud";
import WordCloudAnalyticsPanel from "./WordCloudAnalyticsPanel";

const WordCloudExaminer = ({
  wordclouddata, 
  words, 
  comments,
  analytics
  }: {
    wordclouddata: WordCloud, 
    words: Word[], 
    comments: Comment[]
    analytics: CloudAnalytics
  }) => {
  // const anlytcs: WCAnalytics = getWordCloudAnalyticData(wordclouddata, words);
  // console.log(`Calculated : ${anlytcs}`)
  // console.log(`Stored : ${analytics}`)
  return (
    <Container fluid className="py-3">
      <Row>          
        <WordCloudVisualizer 
        FormattedWordCloudData={getFormattedData(words, wordclouddata.displayCount)}
        sizing={wordclouddata.displayScale}
        seed={wordclouddata.randomseed}
        viewWidth={550}
        viewHeight={550}
        color={`hsl(${wordclouddata.displayColorHue}, ${wordclouddata.displayColorSat}%, ${wordclouddata.displayColorLit}%)`}
        />
      </Row>
      <Row>
        <Card className="my-2 p-2 darkcard1">
          <Row>
            <Col>
              <p className="fs-4">{wordclouddata.views} Views</p>
            </Col>
            <Col>
              <p className="fs-4">{wordclouddata.bookmarks} Bookmarks</p>
            </Col>
          </Row>
        </Card>
      </Row>
      <Row>
        <Card className="p-2 darkcard1">
          <TabContainer defaultActiveKey="analytics">
            <Nav variant="pills" className="gray-pills">
              <Row>
                <Col>
                  <Nav.Link eventKey="desc">Description</Nav.Link>
                </Col>
                <Col>
                  <Nav.Link eventKey="bib">Bibliography</Nav.Link>
                </Col>
                <Col>
                  <Nav.Link eventKey="analytics">Analytics</Nav.Link>
                </Col>
                <Col>
                  <Nav.Link eventKey="wordlist">Word List</Nav.Link>
                </Col>
                <Col>
                  <Nav.Link eventKey="comments">Comments</Nav.Link>
                </Col>
              </Row>
            </Nav>
            <hr/>
            <Row>
              <TabContent style={{ minHeight: '200px' }}>
                <TabPane eventKey="desc">
                  <Container className="p-3">
                    <p className="text-wrap text-break">{wordclouddata.description}</p>
                  </Container>
                </TabPane>
                <TabPane eventKey="bib">
                  <Container className="p-3">
                    <p className="text-wrap text-break">{wordclouddata.bibliography}</p>
                  </Container>
                </TabPane>
                <TabPane eventKey="wordlist">
                  <Container className='p-3'>
                    <WordPaginate 
                    words={words}
                    sourceTotal={wordclouddata.sourceTotal}
                    />
                  </Container>
                </TabPane>
                <TabPane eventKey="analytics">
                  <Container className='p-3'>
                    <WordCloudAnalyticsPanel 
                    analytics={analytics}
                    wcdata={wordclouddata}
                    words={words}
                    />
                  </Container>
                  
                </TabPane>
                <TabPane eventKey="comments">
                  <AddCommentForm wcid={wordclouddata.id}/>
                  {comments.map((entry) => (
                    <Container key={entry.id}>
                      <hr/>
                      <CommentItem comment={entry}/>
                    </Container>
                  ))}
                </TabPane>
              </TabContent>
            </Row>
          </TabContainer>
        </Card>
      </Row>
    </Container>
  )
};

export default WordCloudExaminer;
