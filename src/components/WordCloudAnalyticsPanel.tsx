'use client';
import { clamp, inverseLerp, WCAnalytics } from "@/lib/WordCloudActions"
import { Col, Container, Row } from "react-bootstrap"
import PieChart from "./PieChartComponent";
import { ChartData } from "chart.js";
import { Word, WordCloud } from "@prisma/client";
import { calculateBestFitLine, DataPoint, ScatterWithTrendline } from "./ScatterPlotComponent";
import RadarChart from "./RadarChartComponent";


const WordCloudAnalyticsPanel = ({analytics, wcdata, words}: {analytics: WCAnalytics, wcdata: WordCloud, words: Word[]}) => {
  const remainderCount: number = Math.max((analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal), 0);
  const remainderPercent: number = remainderCount / analytics.totalwordcount *100;
  const piedata: ChartData<"pie"> = {
    labels: [
      `Cloud [${(analytics.cloudvaluepercent).toFixed(2)}%]`,
      `Remainder [${(remainderPercent).toFixed(2)}%]`,
      `Ignored [${(analytics.ignoredvaluepercent).toFixed(2)}%]`
    ],
    datasets: [
      {
        label: "Word Count",
        data:[analytics.cloudtotalvalue, remainderCount, analytics.ignoredvaluetotal],
        backgroundColor: [
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.9}%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.2}% 60%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.5}% ${wcdata.displayColorLit *0.5}%)`,
        ],
        borderColor: [
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
          `hsl(${wcdata.displayColorHue} 100% 100%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.7}% ${wcdata.displayColorLit}%)`,
        ],
        borderWidth: 2,
      },
    ],
  };

  const ignoredSctrpoints: DataPoint[] = [];
  const cloudSctrpoints: DataPoint[] = [];
  const remainderpoints: DataPoint[] = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i].value < 0) {
      ignoredSctrpoints.push({x: words.length -1 -i, y: Math.abs(words[i].value)});
    } else if (i < Math.min(wcdata.displayCount, words.length)) {
      cloudSctrpoints.push({x: words.length -1 -i, y: Math.abs(words[i].value)});
    } else {
      remainderpoints.push({x: words.length -1 -i, y: Math.abs(words[i].value)});
    }
  }
  const trendlinedata: DataPoint[] = calculateBestFitLine(cloudSctrpoints);
  let slope: number = 0.000
  let y_int: number = 0.000
  if (trendlinedata.length == 2) {
    slope = (trendlinedata[1].y - trendlinedata[0].y) / (trendlinedata[1].x - trendlinedata[0].x);
    y_int = (trendlinedata[0].y -(slope *trendlinedata[0].x));
  }
 
//   console.log(trendlinedata);
  const trendedscatterdata: ChartData<'scatter' | 'line', DataPoint[]> = {
    datasets: [
    {
        type: 'line',
        label: `Cloud Words TrendLine: ${(slope).toFixed(3)}x + ${(y_int).toFixed(3)}`,
        data: trendlinedata,
        borderColor: 'rgba(255, 255, 255, 1)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0, // Hides the dots at the ends of the trendline
        tension: 0,     // Keeps the line straight
    },
    {
        type: 'scatter',
        label: 'Ignored/Functional Words',
        data: ignoredSctrpoints,
        backgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.3}%)`,
        borderColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.4}%)`, 
        pointRadius: 5,
    },
    {
        type: 'scatter',
        label: 'Remainder Words',
        data: remainderpoints,
        backgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.6}%)`,
        borderColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.7}%)`, 
        pointRadius: 5,
    },
    {
        type: 'scatter',
        label: 'Cloud Words',
        data: cloudSctrpoints,
        backgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
        borderColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`, 
        pointRadius: 5,
    },
    ],
  };

  const traitsData: number[] = []
  const massThresholds: number[] = [200, 700, 1600, 2800, 5000, 7000]
  let massTracker: number = 0;
  // Focus: the steepness of the count distribution of cloud words 0; ~0.01 5: 6
  traitsData.push(clamp(inverseLerp(0.01, 6.0, analytics.cloudslope)) *5.0);
  // Variety: percentage of unique words to total words; 0: <5%, 5: >= 88%
  traitsData.push(clamp(inverseLerp(5, 88, analytics.uniquepercent)) *5.0);
  // Complexity: cloud average length - (0.4*word average length); 0: <= 1, 5 >= 17
  traitsData.push(clamp(inverseLerp(1.0, 12.0, (analytics.cloudcharavg - (0.4*analytics.wordcharavg)))) *5.0);
  // Mass: source text total word count; 0 <= 200, 1 <= 700, 2 <= 1600, 3 <= 2800, 4 <= 5000 5 <= 7000
  for (let i = 1; i < massThresholds.length; i++) {
    if (analytics.totalwordcount <= massThresholds[i]) {
      massTracker += clamp(inverseLerp(massThresholds[i-1], massThresholds[i], analytics.totalwordcount))
    } else { massTracker += 1 }
  };
  traitsData.push(massTracker);
  // Sampling: percentage of words in cloud out of total; 0 < 1%, 5 >= 30%
  traitsData.push(clamp(inverseLerp(1, 30, analytics.cloudvaluepercent)) *5.0)
  
  const radardata: ChartData<"radar"> = {
    labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
    datasets: [
      {
        label: wcdata.title,
        data: traitsData,
        backgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.7}%)`,
        borderColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
        pointBackgroundColor: `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
        borderWidth: 1.5,
      },
    ],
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
          <PieChart data={piedata}/>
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
        <ScatterWithTrendline data={trendedscatterdata}/>
      </Row>
      <Row style={{height: '400px'}}>  
        <RadarChart data={radardata}/>
      </Row>
    </Container>
  )
}

export default WordCloudAnalyticsPanel;