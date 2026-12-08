'use client';
import { WCAnalytics } from "@/lib/WordCloudActions"
import { Col, Container, Row } from "react-bootstrap"
import PieChart, { generateCloudPieChartData } from "./PieChartComponent";
import { ChartData } from "chart.js";
import { CloudAnalytics, Word, WordCloud } from "@prisma/client";
import { generateScatterPlotData, ScatterWithTrendline } from "./ScatterPlotComponent";
import RadarChart, { generateRadarChartData } from "./RadarChartComponent";


const WordCloudAnalyticsPanel = ({analytics, wcdata, words}: {analytics: WCAnalytics | CloudAnalytics, wcdata: WordCloud, words: Word[]}) => {
  const remainderCount: number = Math.max((analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal), 0);
  const remainderPercent: number = remainderCount / analytics.totalwordcount *100;

  const radardata: ChartData<"radar"> = {
    labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
    datasets: [ generateRadarChartData(wcdata, analytics) ],
  };
  const dataColor1: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.4}%)`
  const dataColor2: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.6}%)`
  const dataColor3: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.5}% ${wcdata.displayColorLit *0.6}%)`
  return (
    <Container>
      <Row>
        <Col>
          <Row>
            <p>
              Source Text Total Word Count: 
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor1, color: '#ffffff' }}
              >{analytics.totalwordcount}</span>
              
            </p>
          </Row>
          <Row>
            <p>
              Unique Words:
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor1, color: '#ffffff' }}
              >{analytics.uniquecount}</span>
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor2, color: '#ffffff' }}
              >{(analytics.uniquepercent).toFixed(3)}%</span>
            </p>
          </Row>
          <Row><hr/></Row>
          <Row>
            <p>
              WordCloud Count:
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor1, color: '#ffffff' }}
              >{analytics.cloudtotalvalue}</span>
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor2, color: '#ffffff' }}
              >{(analytics.cloudvaluepercent).toFixed(3)}%</span>
            </p>
          </Row>
          <Row>
            <p>
              Ignored Words Count:
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor1, color: '#ffffff' }}
              >{analytics.ignoredvaluetotal}</span>
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor2, color: '#ffffff' }}
              >{(analytics.ignoredvaluepercent).toFixed(3)}%</span>
            </p>
          </Row>
          <Row>
            <p>
              Remainder Count:
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor1, color: '#ffffff' }}
              >{remainderCount}</span>
              <span  
              className="badge fs-6 mx-2"
              style={{ backgroundColor: dataColor2, color: '#ffffff' }}
              >{(remainderPercent).toFixed(3)}%</span>
            </p>
          </Row>
        </Col>
        <Col>
          <PieChart data={generateCloudPieChartData(wcdata, analytics)}/>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row>
        <Col>
          <p>
            Average Cloud Word Value:
            <span  
            className="badge fs-6 mx-2"
            style={{ backgroundColor: dataColor3, color: '#ffffff' }}
            >{(analytics.cloudvalueavg).toFixed(3)} +/-{(analytics.cloudvaluestd).toFixed(3)}</span>
          </p>
          <p>Average Cloud Word Length:
            <span  
            className="badge fs-6 mx-2"
            style={{ backgroundColor: dataColor3, color: '#ffffff' }}
            >{(analytics.cloudcharavg).toFixed(3)} +/-{(analytics.cloudcharstd).toFixed(3)}</span>
          </p>
        </Col>
        <Col>
          <p>
            Average Word Value:
            <span  
            className="badge fs-6 mx-2"
            style={{ backgroundColor: dataColor3, color: '#ffffff' }}
            >{(analytics.wordvalueavg).toFixed(3)} +/-{(analytics.wordvaluestd).toFixed(3)}</span>
          </p>
          <p>
            Average Word Length:
            <span  
            className="badge fs-6 mx-2"
            style={{ backgroundColor: dataColor3, color: '#ffffff' }}
            >{(analytics.wordcharavg).toFixed(3)} +/-{(analytics.wordcharstd).toFixed(3)}</span>
          </p>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row 
        className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
        style={{height: '450px'}}>
        <ScatterWithTrendline data={generateScatterPlotData(wcdata, words)}/>
      </Row>
      <Row style={{height: '500px'}}>  
        <RadarChart data={radardata}/>
      </Row>
    </Container>
  )
}

export default WordCloudAnalyticsPanel;