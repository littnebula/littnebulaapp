'use client';
import { WCAnalytics } from "@/lib/WordCloudActions"
import { Col, Container, Row } from "react-bootstrap"
import PieChart from "./PieChartComponent";
import { ChartData } from "chart.js";
import { Word, WordCloud } from "@prisma/client";
import { calculateBestFitLine, DataPoint, ScatterWithTrendline } from "./ScatterPlotComponent";
import RadarChart from "./RadarChartComponent";


const WordCloudAnalyticsPanel = ({analytics, wcdata, words}: {analytics: WCAnalytics, wcdata: WordCloud, words: Word[]}) => {
  const remainderCount: number = (analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal);
  const remainderPercent: number = (analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal) / analytics.totalwordcount *100;
  const piedata: ChartData<"pie"> = {
    labels: [
      `Cloud [${(analytics.cloudvaluepercent).toFixed(2)}%]`,
      `Ignored [${(analytics.ignoredvaluepercent).toFixed(2)}%]`,
      `Remainder [${(remainderPercent).toFixed(2)}%]`
    ],
    datasets: [
      {
        label: "Word Count",
        data:[analytics.cloudtotalvalue, analytics.ignoredvaluetotal, remainderCount],
        backgroundColor: [
          `hsla(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.9}% 50%)`,
          `hsla(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.5}% ${wcdata.displayColorLit *0.7}% 50%)`,
          `hsla(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.3}% ${wcdata.displayColorLit *0.4}% 50%)`,
        ],
        borderColor: [
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.7}% ${wcdata.displayColorLit}%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.4}% ${wcdata.displayColorLit}%)`,
        ],
        borderWidth: 2,
      },
    ],
  };

  const scatterpoints: DataPoint[] = words.map<DataPoint>((word, idx) => ({
    x: idx,
    y: Math.abs(word.value),
  }));
  const trendedscatterdata: ChartData<'scatter' | 'line', DataPoint[]> = {
    datasets: [
    {
        type: 'scatter',
        label: 'Observations',
        data: scatterpoints,
        backgroundColor: `hsla(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}% 100%)`,
        pointRadius: 5,
    },
    {
        type: 'line',
        label: 'Line of Best Fit',
        data: calculateBestFitLine(scatterpoints),
        borderColor: 'rgb(255, 255, 255)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0, // Hides the dots at the ends of the trendline
        tension: 0,     // Keeps the line straight
    },
    ],
  };

  const radardata: ChartData<"radar"> = {
    labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
    datasets: [
      {
        label: "",
        data: [1, 3, 3, 5, 2],
        backgroundColor: `hsla(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.7}% 30%)`,
        borderColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
        pointBackgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
        borderWidth: 2,
      },
    ],
  };

  return (
    <Container>
      <Row>
        <Col>
          <Row>
            <p>Source Text Total Word Count: {analytics.totalwordcount}</p>
          </Row>
          <Row>
            <p>Unique Words: {analytics.uniquecount}: [{(analytics.uniquepercent).toFixed(3)}%]</p>
          </Row>
          <Row><hr/></Row>
          <Row>
            <p>WordCloud Count: {analytics.cloudtotalvalue}: [{(analytics.cloudvaluepercent).toFixed(3)}%]</p>
          </Row>
          <Row>
            <p>Ignored Words Count: {analytics.ignoredvaluetotal}: [{(analytics.ignoredvaluepercent).toFixed(3)}%]</p>
          </Row>
          <Row>
            <p>Remainder Count: 
              {remainderCount}:
              [{(remainderPercent).toFixed(3)}%]
            </p>
          </Row>
        </Col>
        <Col>
          <PieChart data={piedata}/>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row>
        <Col>
          <p>Average Cloud Word Value: {(analytics.cloudvalueavg).toFixed(3)} +/-{(analytics.cloudvaluestd).toFixed(3)}</p>
          <p>Average Cloud Word Length: {(analytics.cloudcharavg).toFixed(3)} +/-{(analytics.cloudcharstd).toFixed(3)}</p>
        </Col>
        <Col>
          <p>Average Word Value: {(analytics.wordvalueavg).toFixed(3)} +/-{(analytics.wordvaluestd).toFixed(3)}</p>
          <p>Average Word Length: {(analytics.wordcharavg).toFixed(3)} +/-{(analytics.wordcharstd).toFixed(3)}</p>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row 
        className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
        style={{height: '300px'}}>
        <ScatterWithTrendline data={trendedscatterdata}/>
      </Row>
      <Row style={{height: '300px'}}>  
        <RadarChart data={radardata}/>
      </Row>
    </Container>
  )
}

export default WordCloudAnalyticsPanel;