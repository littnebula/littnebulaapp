'use client';
import { Word, WordCloud } from '@prisma/client';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, LineElement, LineController,  Tooltip, Legend);

export interface DataPoint {
  x: number;
  y: number;
}

const options: ChartOptions<'scatter'> = {
  responsive: true,
  plugins: {
    // 1. Dataset legend labels (e.g., "Observations", "Line of Best Fit")
    legend: {
      labels: {
        color: '#e2e8f0',
        font: {
          family: "'Inter', sans-serif",
          size: 14,
          weight: 'bold',
        },
      },
    },
    tooltip: {
      enabled: false, // Completely turns off tooltips on hover
    },
  },
  scales: {
    x: {
      type: 'linear',
      position: 'bottom',
      // 2. Axis title (e.g., "Time (seconds)")
      title: {
        display: true,
        text: 'Word Values In Sorted Order',
        color: '#f8fafc',
        font: {
          family: "'Inter', sans-serif",
          size: 16,
          weight: 'bold',
        },
      },
      // 3. Scale numbers/ticks along the axis
      ticks: {
        color: '#dedfe000',
        font: {
          family: "'Inter', sans-serif",
          size: 12,
        },
      },
      // Optional: Grid line and axis border colors
      grid: {
        color: 'rgba(255, 255, 255, 0.44)',
      },
      border: {
        color: '#bec1c6',
      },
    },
    y: {
      type: 'linear',
      title: {
        display: true,
        text: 'Word Counts',
        color: '#f8fafc',
        font: {
          family: "'Inter', sans-serif",
          size: 16,
          weight: 'bold',
        },
      },
      ticks: {
        color: '#94a3b8',
        font: {
          family: "'Inter', sans-serif",
          size: 12,
        },
      },
      grid: {
        color: 'rgba(255, 255, 255, 0.46)',
      },
      border: {
        color: '#64748b',
      },
    },
  },
};

export function calculateBestFitLine(points: DataPoint[]): DataPoint[] {
  const n = points.length;
  if (n < 2) return [];

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  let minX = points[0].x;
  let maxX = points[0].x;

  for (const point of points) {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumXX += point.x * point.x;

    if (point.x < minX) minX = point.x;
    if (point.x > maxX) maxX = point.x;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return [
    { x: minX, y: slope * minX + intercept },
    { x: maxX, y: slope * maxX + intercept },
  ];
}

export const ScatterWithTrendline = ({data}: {data: ChartData<'scatter' | 'line', DataPoint[]>}) => {
  // Cast data as ChartData<'scatter'> if TypeScript complains about mixed dataset types on <Scatter />
  return (
    <Scatter data={data as ChartData<'scatter'>} options={options} />
  );
};

export function generateScatterPlotData(wcdata: WordCloud, words: Word[]) {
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

  return trendedscatterdata;
}
