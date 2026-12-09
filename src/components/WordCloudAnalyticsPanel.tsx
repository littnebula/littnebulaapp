'use client';
import { WCAnalytics } from "@/lib/WordCloudActions"
import { Col, Container, Row } from "react-bootstrap"
import PieChart, { generateCloudPieChartData } from "./PieChartComponent";
import { ChartData } from "chart.js";
import { CloudAnalytics, Word, WordCloud } from "@prisma/client";
import { generateScatterPlotData, ScatterWithTrendline } from "./ScatterPlotComponent";
import RadarChart, { generateRadarChartData } from "./RadarChartComponent";

const tooltipBadge = (text: string | number, tltp: string, color: string) => (
  <span
    className="badge fs-6 mx-2 position-relative hover-tooltip-trigger"
    style={{ backgroundColor: color, color: "#ffffff", cursor: "help" }}
  >
    {text}
    <span
      role="tooltip"
      className="hover-tooltip-box position-absolute start-100 top-50 translate-middle-y ms-2 text-white rounded px-2 py-1 fw-normal shadow-sm"
      style={{ backgroundColor: '#000000b7' }}
    >
      {tltp}
      <span className="hover-tooltip-arrow position-absolute end-100 top-50 translate-middle-y" />
    </span>
  </span>
)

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
              {tooltipBadge(analytics.totalwordcount, "Total word count of the original text", dataColor1)}
            </p>
          </Row>
          <Row>
            <p>
              Unique Words:
              {tooltipBadge(analytics.uniquecount, "Number of Unique words found in original text", dataColor1)}
              {tooltipBadge(`${(analytics.uniquepercent).toFixed(3)}%`, "Percentage of Unique words out of total words in source text", dataColor2)}
            </p>
          </Row>
          <Row><hr/></Row>
          <Row>
            <p>
              WordCloud Count:
              {tooltipBadge(analytics.cloudtotalvalue, "The Sum of word counts for all words in the Word Cloud", dataColor1)}
              {tooltipBadge(`${(analytics.cloudvaluepercent).toFixed(3)}%`, "Percentage of Word Cloud Total out of Source text total", dataColor2)}
            </p>
          </Row>
          <Row>
            <p>
              Ignored Words Count:
              {tooltipBadge(analytics.ignoredvaluetotal, "The absolute sum of word counts for all function / filler word ignored", dataColor1)}
              {tooltipBadge(`${(analytics.ignoredvaluepercent).toFixed(3)}%`, "Percentage of Ignored words total out of Source text total", dataColor2)}
            </p>
          </Row>
          <Row>
            <p>
              Remainder Count:
              {tooltipBadge(remainderCount, "The sum of word counts for words not ignored or in cloud", dataColor1)}
              {tooltipBadge(`${(remainderPercent).toFixed(3)}%`, "Percentage of Remainder words total out of Source text total", dataColor2)}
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
            {tooltipBadge(`${(analytics.cloudvalueavg).toFixed(3)} +/- ${(analytics.cloudvaluestd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Counts in Cloud", 
            dataColor3)}
          </p>
          <p>Average Cloud Word Length:
            {tooltipBadge(`${(analytics.cloudcharavg).toFixed(3)} +/- ${(analytics.cloudcharstd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Lengths in Cloud", 
            dataColor3)}
          </p>
        </Col>
        <Col>
          <p>
            Average Word Value:
            {tooltipBadge(`${(analytics.wordvalueavg).toFixed(3)} +/- ${(analytics.wordvaluestd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Counts in Source Text", 
            dataColor3)}
          </p>
          <p>
            Average Word Length:
            {tooltipBadge(`${(analytics.wordcharavg).toFixed(3)} +/- ${(analytics.wordcharstd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Lenghts in Source Text", 
            dataColor3)}
          </p>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row 
        className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
        style={{height: '480px'}}>
        <h4 className="text-center">Word Frequency Distribution In Sorted Ascending order</h4>
        <ScatterWithTrendline data={generateScatterPlotData(wcdata, words)}/>
      </Row>
      <hr />
      <Row style={{height: '500px'}} className="my-2">  
        <h4 className="text-center">Territory Astra</h4>
        <RadarChart data={radardata} showlegend={false}/>
      </Row>
    </Container>
  )
}

export default WordCloudAnalyticsPanel;