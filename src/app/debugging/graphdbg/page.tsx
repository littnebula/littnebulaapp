'use client';
import DonutChart from '@/components/DonutChartComponent';
import { HorizBarChart } from '@/components/HorizBarChartComponent';
import PieChart from '@/components/PieChartComponent';
import RadarChart from '@/components/RadarChartComponent';
import { calculateBestFitLine, DataPoint, ScatterWithTrendline } from '@/components/ScatterPlotComponent';
import WordWeb from '@/components/WordWebDisplay';
import { prisma } from '@/lib/prisma';
import { Word, WordCloud } from '@prisma/client';
import { ChartData } from 'chart.js';
import { notFound } from 'next/navigation';
import { Card, Col, Container, Row } from 'react-bootstrap';
import { GraphEdge, GraphNode } from 'reagraph';

const nodes: GraphNode[] = [
  { id: 'central', label: 'Ocean', size: 20, fill: '#0284c7', data: { cloud: `Title \n(0)`} },
  { id: 'waves', label: 'Waves', size: 7, fill: '#38bdf8', data: { cloud: `Title \n(0)`} },
  { id: 'coral', label: 'Coral Reef', size: 7, fill: '#38bdf8', data: { cloud: `Title (1)`} },
  { id: 'tides', label: 'Tides', size: 7, fill: '#38bdf8', data: { cloud: `Title (1)`} },
  { id: 'marine', label: 'Marine Life', size: 8, fill: '#0ea5e9', data: { cloud: `Title (2)`} },
  { id: 'whales', label: 'Whales', size: 5, fill: '#7dd3fc', data: { cloud: `Title (1)`} },
  { id: 'kelp', label: 'Kelp', size: 5, fill: '#7dd3fc', data: { cloud: `Title (1)`} },
];

const edges: GraphEdge[] = [
  { id: 'e1', source: 'central', target: 'waves', label: 'motion' },
  { id: 'e2', source: 'central', target: 'coral', label: 'ecosystem' },
  { id: 'e3', source: 'central', target: 'tides', label: 'gravity' },
  { id: 'e4', source: 'central', target: 'marine', label: 'contains' },
  { id: 'e5', source: 'marine', target: 'whales', label: 'species' },
  { id: 'e6', source: 'marine', target: 'kelp', label: 'flora' },
  { id: 'e7', source: 'marine', target: 'whales', label: 'biomass' },
];

const piedata: ChartData<"pie"> = {
  labels: ["Direct", "Organic Search", "Social Media", "Referral"],
  datasets: [
    {
      label: "Visitors",
      data:[40, 19, 3, 5, 2, 3],
      backgroundColor: [
        "rgba(54, 163, 235, 0.5)",
        "rgba(75, 192, 192, 0.5)",
        "rgba(255, 206, 86, 0.5)",
        "rgba(255, 99, 132, 0.5)",
      ],
      borderColor: [
        "rgba(54, 162, 235, 1)",
        "rgba(75, 192, 192, 1)",
        "rgba(255, 206, 86, 1)",
        "rgba(255, 99, 132, 1)",
      ],
      borderWidth: 2,
    },
  ],
};

const dntdata: ChartData<"doughnut"> = {
  labels: ["Direct", "Organic Search", "Social Media", "Referral"],
  datasets: [
    {
      label: "Visitors",
      data:[40, 19, 3, 5, 2, 3],
      backgroundColor: [
        "rgba(54, 163, 235, 0.5)",
        "rgba(75, 192, 192, 0.5)",
        "rgba(255, 206, 86, 0.5)",
        "rgba(255, 99, 132, 0.5)",
      ],
      borderColor: [
        "rgba(54, 162, 235, 1)",
        "rgba(75, 192, 192, 1)",
        "rgba(255, 206, 86, 1)",
        "rgba(255, 99, 132, 1)",
      ],
      borderWidth: 2,
    },
  ],
};

const radardata: ChartData<"radar"> = {
  labels: ["Frontend", "Backend", "DevOps", "Database", "Testing", "Security"],
  datasets: [
    {
      label: "Candidate A",
      data: [1, 3, 3, 5, 2, 3],
      backgroundColor: "rgba(59, 130, 246, 0.25)",
      borderColor: "rgb(59, 130, 246)",
      pointBackgroundColor: "rgb(59, 130, 246)",
      borderWidth: 2,
    },
    {
      label: "Candidate B",
      data: [2, 5, 3, 1, 1, 1],
      backgroundColor: "rgba(34, 197, 94, 0.25)",
      borderColor: "rgb(34, 197, 94)",
      pointBackgroundColor: "rgb(34, 197, 94)",
      borderWidth: 2,
    },
  ],
};

const scatterData: DataPoint[] = [
    { x: 1, y: 2.1 },
    { x: 2, y: 3.9 },
    { x: 3, y: 6.2 },
    { x: 4, y: 7.8 },
    { x: 5, y: 3.5 },
  ];

// 3. Type the chart data to allow mixed 'scatter' and 'line' datasets
  const trendedscatterdata: ChartData<'scatter' | 'line', DataPoint[]> = {
    datasets: [
      {
        type: 'scatter',
        label: 'Observations',
        data: scatterData,
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        pointRadius: 5,
      },
      {
        type: 'line',
        label: 'Line of Best Fit',
        data: calculateBestFitLine(scatterData),
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0, // Hides the dots at the ends of the trendline
        tension: 0,     // Keeps the line straight
        
      },
    ],
  };

const bardata: ChartData<'bar'> = {
  labels: ['January', 'February', 'March', 'April', 'May'],
  datasets: [
    {
      label: 'data 1',
      data:[1,2,3,4,5,6,7],
      backgroundColor: 'rgba(53, 162, 235, 0.6)',
      borderColor: 'rgb(53, 162, 235)',
      borderWidth: 1,
    },
    {
      label: 'data 2',
      data:[6,3,2,4,5,6,5],
      backgroundColor: 'rgba(235, 214, 53, 0.6)',
      borderColor: 'rgb(235, 162, 53)',
      borderWidth: 1,
    },
  ],
};

/** The Home page. */
const GraphDebugging = () => {
  // const collectionId = 3;
  // const collectionResult = await prisma.collection.findUnique({
  //   where: { id: collectionId},
  //   include: {
  //     dataset: {
  //       include: {
  //         wordcloud: {
  //           include: {
  //             wordData: true,
  //           }
  //         }
  //       }
  //     },
  //     comments: true
  //   }
  // });
  // if (!collectionResult) {
  //   return notFound();
  // }
  // const { dataset, comments, ...collection } = collectionResult;
  // const wordclouds: WordCloud[] = dataset.map((item) => item.wordcloud);
  // const words: Word[][] = dataset.map((item) => item.wordcloud.wordData)
  
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row>
        <h1 className="text-2xl font-bold mb-4">Word Web Visualization</h1>
        <Container fluid className='m-10 w-3/4'>
          <WordWeb
          webnodes={nodes}
          weblinks={edges}
          />
        </Container>
      </Row>
      <Row className="g-4 justify-content-center d-flex">
        <Col className="">
          <Card 
            className='darkcard1 d-flex mx-auto p-3'
            style={{height: '400px'}}
          >
            <h1 className="text-2xl font-bold mb-4">Pie Chart</h1>
            <PieChart data={piedata}/>
            
          </Card>
        </Col>
        
        <Col className="">
          <Card 
            className='darkcard1 d-flex mx-auto p-3'
            style={{height: '400px'}}
          >
            <h1 className="text-2xl font-bold mb-4">Pie Chart</h1>
            <DonutChart 
            data={dntdata}
            iconstyle='cloudy'
            iconsize={70}
            showlegend={false}
            showtooltip={false}
            />
            
          </Card>
        </Col>
      </Row>
      <Row>
        <Card 
            className='darkcard1 d-flex mx-auto p-3'
            style={{height: '400px'}}
          >
          <h1 className="text-2xl font-bold mb-4">Radar Chart</h1>
          <RadarChart data={radardata}/>
        </Card>
      </Row>
      <Row>
        <Card 
          className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
          style={{height: '400px'}}
        >
          <ScatterWithTrendline data={trendedscatterdata}/>
        </Card>
      </Row>
      <Row>
        <Card 
          className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
          style={{minHeight: '400px'}}
        >
          <HorizBarChart data={bardata}/>
        </Card>
      </Row>
    </Container>
  </main>
)};

export default GraphDebugging;