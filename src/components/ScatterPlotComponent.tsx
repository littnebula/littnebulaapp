'use client';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend);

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
  },
  scales: {
    x: {
      type: 'linear',
      position: 'bottom',
      // 2. Axis title (e.g., "Time (seconds)")
      title: {
        display: true,
        text: 'X-Axis Label',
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
        text: 'Y-Axis Label',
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

function calculateBestFitLine(points: DataPoint[]): DataPoint[] {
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

export const ScatterWithTrendline = ({dataset}: {dataset: DataPoint[]}) => {
  const trendlineData = calculateBestFitLine(dataset);

  // 3. Type the chart data to allow mixed 'scatter' and 'line' datasets
  const data: ChartData<'scatter' | 'line', DataPoint[]> = {
    datasets: [
      {
        type: 'scatter',
        label: 'Observations',
        data: dataset,
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        pointRadius: 5,
      },
      {
        type: 'line',
        label: 'Line of Best Fit',
        data: trendlineData,
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0, // Hides the dots at the ends of the trendline
        tension: 0,     // Keeps the line straight
      },
    ],
  };

  // Cast data as ChartData<'scatter'> if TypeScript complains about mixed dataset types on <Scatter />
  return (
    <Scatter data={data as ChartData<'scatter'>} options={options} />
  );
};
