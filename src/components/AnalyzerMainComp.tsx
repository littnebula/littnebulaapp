'use client';
import { CloudAnalytics, Collection, Comment, VisibilityType, Word, WordCloud } from "@prisma/client";
import { Card, Col, Container, Nav, Row, TabContainer, TabContent, TabPane } from "react-bootstrap";
import WordCloudVisualizer from "./WordCloudVisualizer";
import { calculateCloudAnalytics, getFormattedData, stringToHslColor } from "@/lib/WordCloudActions";
import AddCommentForm from "./AddCommentForm";
import CommentItem from "./CommentItem";
import WordCloudAnalyticsPanel from "./WordCloudAnalyticsPanel";
import WordWeb, { generateWebData, webdataformat } from "./WordWebDisplay";
import { HorizBarChart } from "./HorizBarChartComponent";
import { truncateString } from "@/lib/WordCloudActions";
import { ChartData } from "chart.js";
import WordCloudAnalyzedCard from "./WordCloudAnalyzedCard";
import RadarChart, { generateRadarChartData } from "./RadarChartComponent";
import PieChart, { generateClusterPieChartData } from "./PieChartComponent";

const AnalyzerMainComponent = ({ 
    collData, 
    wordclouds, 
    words,
    analytics,
    comments
    }: { 
    collData: Collection, 
    wordclouds: WordCloud[] 
    words: Word[][]
    analytics: CloudAnalytics[]
    comments: Comment[]
  }) => {
  const mergeWCBuffer: WordCloud = {
    id: -1,
    displayColorHue: collData.displayColorHue,
    displayColorSat: collData.displayColorSat,
    displayColorLit: collData.displayColorLit,
    displayCount: 0,
    sourceTotal: 0,
    randomseed: 0,
    displayScale: 1,

    displayIcon: '',
    createdAt: new Date("2026-12-04T22:30:00"),
    visibility: VisibilityType.PUBLIC,
    language: '',
    title: '', description: '', bibliography: '', editors: [], owner: '',
    tags: [], views: 0, bookmarks: 0, creatorId: -1,
  };
  wordclouds.forEach(wc => {
    mergeWCBuffer.displayCount += wc.displayCount;
    mergeWCBuffer.sourceTotal += wc.sourceTotal;
    mergeWCBuffer.randomseed += wc.randomseed;
  });
  mergeWCBuffer.displayCount = Math.ceil(mergeWCBuffer.displayCount /wordclouds.length);
  mergeWCBuffer.randomseed /= wordclouds.length;
  const allwordSet: Word[] = structuredClone(words[0]);
  for (let i = 1; i < words.length; i++) {
    for (let j = 0; j < words[i].length; j++) {
      const foundWord = allwordSet.find((word) => word.text === words[i][j].text)
      if (!foundWord) {
        allwordSet.push({ ...words[i][j] });
      } else {
        foundWord.value += words[i][j].value;
      }
    }
  }
  allwordSet.sort((a, b) => b.value - a.value);

  const wordwebDataset: webdataformat = generateWebData(wordclouds, words);

  const bardata: ChartData<'bar'> = {
    labels: wordclouds.map((wc) => truncateString(wc.title, 20)),
    datasets: [
      // {
      //   label: 'data 1',
      //   data:[1,2,3,4,5,6,7],
      //   backgroundColor: 'rgba(53, 162, 235, 0.6)',
      //   borderColor: 'rgb(53, 162, 235)',
      //   borderWidth: 1,
      // },
    ],
  };
  for (let i = 0; i < collData.trendingWords.length; i++) {
    const trendTracker: number[] = []
    for (let j = 0; j < wordclouds.length; j++) {
      const foundWord: Word | undefined = words[j].find(word => word.text === collData.trendingWords[i])
      trendTracker.push(foundWord?.value ?? 0);
    }
    bardata.datasets.push({
      label: collData.trendingWords[i],
      data: trendTracker,
      backgroundColor: stringToHslColor(collData.trendingWords[i], 70, 50),
      borderColor: stringToHslColor(collData.trendingWords[i], 100, 70),
      borderWidth: 1,
    })
  }

  // merged traits data display for split view
  // const analytics: WCAnalytics[] = wordclouds.map((wc,idx) => calculateCloudAnalytics(words[idx], wc.sourceTotal, wc.displayCount));
  // console.log(analytics)
  const mergedradardata: ChartData<"radar"> = {
    labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
    datasets: wordclouds.map((wc, idx) => generateRadarChartData(wc, analytics[idx]))
  };

  return (
    <Container>
      <Card className="p-2 darkcard1">
        <TabContainer defaultActiveKey="overview">
          <Nav variant="pills" className="gray-pills">
            <Row>
              <Col>
                <Nav.Link eventKey="overview">Overview</Nav.Link>
              </Col>
              <Col>
                <Nav.Link eventKey="web">Web</Nav.Link>
              </Col>
              <Col>
                <Nav.Link eventKey="split">Split</Nav.Link>
              </Col>
              <Col>
                <Nav.Link eventKey="trends">Trends</Nav.Link>
              </Col>
            </Row>
          </Nav>
          <Row>
            <TabContent>
              <TabPane eventKey="overview">
                <Row>
                  <WordCloudVisualizer 
                    FormattedWordCloudData={getFormattedData(allwordSet, mergeWCBuffer.displayCount + wordclouds.length)}
                    sizing={1.0}
                    seed={mergeWCBuffer.randomseed}
                    viewWidth={600}
                    viewHeight={600}
                    color={`hsl(${mergeWCBuffer.displayColorHue}, ${mergeWCBuffer.displayColorSat}%, ${mergeWCBuffer.displayColorLit}%)`}
                  />
                </Row>
                <hr/>
                <Row>
                  <Container className='p-4'>
                    <WordCloudAnalyticsPanel 
                      analytics={calculateCloudAnalytics(allwordSet, mergeWCBuffer.sourceTotal, mergeWCBuffer.displayCount)}
                      wcdata={mergeWCBuffer}
                      words={allwordSet}
                    />
                  </Container>
                  
                </Row>
              </TabPane>
              <TabPane eventKey='web'>
                <WordWeb
                  webnodes={wordwebDataset.nodes}
                  weblinks={wordwebDataset.edges}
                />
              </TabPane>
              <TabPane eventKey="split">
                <Row>
                  <h2 className="text-center">Territory Source Text Totals</h2>
                </Row>
                <Row>
                  <Col style={{height:'360px'}}>
                    <PieChart data={generateClusterPieChartData(wordclouds)} />
                  </Col>
                </Row>
                <hr/>
                <Row>
                  <h2 className="text-center">Territory Compiled Astrus</h2>
                </Row>
                <Row>
                  <Col style={{height:'500px'}}>
                    <RadarChart data={mergedradardata} />
                  </Col>
                </Row>
                <hr/>
                {wordclouds.map((wc, idx) => (
                  <Row key={wc.id} className="py-1 justify-content-center">
                    <WordCloudAnalyzedCard 
                    wcdata={wc}
                    words={words[idx]}
                    analytics={analytics[idx]}
                    />
                  </Row>
                ))}
              </TabPane>
              <TabPane eventKey='trends'>
                <Card 
                  className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
                  style={{minHeight: '500px'}}
                >
                  <HorizBarChart data={bardata}/>
                </Card>
              </TabPane>
            </TabContent>
          </Row>
        </TabContainer>
      </Card>
      <hr/>
      <Card className="my-2 p-2 darkcard1">
        <Row>
          <Col>
            <p className="fs-4">{collData.views} Views</p>
          </Col>
          <Col>
            <p className="fs-4">{collData.bookmarks} Bookmarks</p>
          </Col>
        </Row>
      </Card>
      <Card className="p-2 darkcard1">
        <TabContainer defaultActiveKey="desc">
          <Nav variant="pills" className="gray-pills">
            <Row>
              <Col>
                <Nav.Link eventKey="desc">Description</Nav.Link>
              </Col>
              <Col>
                <Nav.Link eventKey="comments">Comments</Nav.Link>
              </Col>
            </Row>
          </Nav>
          <Row>
            <TabContent>
              <TabPane eventKey="desc">
                <Container className="p-2">
                  <p>{collData.description}</p>
                </Container>
              </TabPane>
              <TabPane eventKey='comments'>
                <AddCommentForm collid={collData.id}/>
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
      <Container style={{height: '200px'}}>

      </Container>
    </Container>
  )
}

export default AnalyzerMainComponent;
