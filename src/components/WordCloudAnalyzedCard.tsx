'use client';
import { Card, Col, Row } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { Word, WordCloud } from '@prisma/client';
import { clamp, getFormattedData, getWordCloudAnalyticData, inverseLerp, truncateString, WCAnalytics } from '@/lib/WordCloudActions';
import WordCloudVisualizer from './WordCloudVisualizer';
import { ChartData } from 'chart.js';
import DonutChart from './DonutChartComponent';
import RadarChart, { generateRadarChartData } from './RadarChartComponent';


function stringToHslColor(
  seed: string,
  saturation: number = 70,
  lightness: number = 50
): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

const WordCloudAnalyzedCard = ({wcdata, words, analytics}: {wcdata: WordCloud, words: Word[], analytics: WCAnalytics}) => {
  // const iconColor = `hsl(${displayColorHue}, ${displayColorSat}%, ${displayColorLit}%)`;
    const remainderCount: number = Math.max((analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal), 0);
    const remainderPercent: number = remainderCount / analytics.totalwordcount *100;
    const donutdata: ChartData<"doughnut"> = {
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
    
    const radardata: ChartData<"radar"> = {
      labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
      datasets: [generateRadarChartData(wcdata, analytics)],
    };


  return (
    <Card
      className="text-light mx-3"
      style={{
        background: `linear-gradient(210deg, hsl(${wcdata.displayColorHue}, ${wcdata.displayColorSat * 0.6}%, 10%), #00000067)`,
        border: '2px solid #b9b9b9',
        borderColor: `hsl(${wcdata.displayColorHue}, ${(wcdata.displayColorSat * 0.5)}%, ${(wcdata.displayColorLit *0.8)}%)`,
        borderRadius: '0.375rem',
        borderStyle: 'outset',
        width: 'fit-content',
      }}
    >
      <Link
        href={`/examine/${wcdata.id}`}
        className="text-decoration-none text-reset"
      >
        <Card.Title className="mb-1">
            <Row className="align-items-baseline g-2">
                <Col xs="auto" className='mx-2'>
                <h3 className="card-title mb-0">
                    {truncateString(wcdata.title, 20)}
                </h3>
                </Col>
                <Col xs="auto">
                <p className="mb-0" style={{ color: '#b4b4b4' }}>
                    <small>
                    {new Intl.DisplayNames(['en'], { type: 'language' }).of(wcdata.language) ?? wcdata.language}
                    </small>
                </p>
                </Col>
                <Col xs="auto" className='ms-auto'>
                <p className="mb-0">
                    <small>{wcdata.owner}</small>
                </p>
                </Col>
            </Row>
            </Card.Title>
        <Card.Body>
            <Row>
                <Col xs='auto' style={{width: '160px'}}>
                    <DonutChart 
                    data={donutdata}
                    iconstyle={wcdata.displayIcon}
                    iconsize={40}
                    showlegend={false}
                    showtooltip={false}
                    />
                </Col>
                <Col xs='auto' style={{width: '280px'}}>
                    <WordCloudVisualizer
                    FormattedWordCloudData={getFormattedData(words, wcdata.displayCount)}
                    sizing={0.35}
                    seed={wcdata.randomseed}
                    viewWidth={220}
                    viewHeight={180}
                    editable={false}
                    disablelinks={true}
                    color={`hsl(${wcdata.displayColorHue}, ${wcdata.displayColorSat}%, ${wcdata.displayColorLit}%)`}
                    />
                </Col>
                <Col xs='auto' style={{width: '200px'}}>
                    <RadarChart
                    data={radardata}
                    showlegend={false}
                    showtooltip={false}
                    showlabels={false}
                    />
                </Col>

            </Row>
        </Card.Body>
      </Link>
    </Card>
  );
};

export default WordCloudAnalyzedCard;
