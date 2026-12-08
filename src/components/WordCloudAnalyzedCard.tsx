'use client';
import { Card, Col, Row } from 'react-bootstrap';
import Link from 'next/link';
import { Word, WordCloud } from '@prisma/client';
import { getFormattedData, truncateString, WCAnalytics } from '@/lib/WordCloudActions';
import WordCloudVisualizer from './WordCloudVisualizer';
import { ChartData } from 'chart.js';
import DonutChart, { generateCloudDonutChartData } from './DonutChartComponent';
import RadarChart, { generateRadarChartData } from './RadarChartComponent';


const WordCloudAnalyzedCard = ({wcdata, words, analytics}: {wcdata: WordCloud, words: Word[], analytics: WCAnalytics}) => {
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
                    data={generateCloudDonutChartData(wcdata, analytics)}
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
