'use client';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BAR_THICKNESS = 16; // Fixed pixel height for each bar
const BAR_GAP = 4;       // Vertical spacing between bars
const EXTRA_PADDING = 20; // Space for top legend, title, and X-axis

const options: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false, // 1. Crucial: allows container height to control chart height
  indexAxis: 'y',
  plugins: {
    legend: {
      position: 'top',
      labels: {
        color: '#bcbcbc',
        font: {
          size: 14,
          weight: 'bold',
        },
      },
    },
    title: {
      display: true,
      text: '',
      color: '#f1f1f1',
      font: {
        size: 18,
      },
    },
  },
  scales: {
    x: {
      ticks: {
        color: '#c7c7c7',
        font: {
          size: 12,
        },
      },
      grid: {
        display: false,
      },
    },
    y: {
      beginAtZero: true,
      ticks: {
        color: '#ffffff',
        font: {
          size: 12,
        },
      },
      grid: {
        color: '#e2e8f0',
      },
    },
  },
};

export const HorizBarChart = ({ data }: { data: ChartData<'bar'> }) => {
  // 2. Calculate total height based on label count (and dataset count if grouped)
  const itemCount = data.labels?.length ?? 0;
  const datasetCount = data.datasets.length || 1;
  const dynamicHeight = Math.max(
    itemCount * datasetCount * (BAR_THICKNESS + BAR_GAP) + EXTRA_PADDING,
    150 // Minimum fallback height when data is empty
  );

  // 3. Enforce barThickness on every dataset passed in
  const formattedData: ChartData<'bar'> = {
    ...data,
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      barThickness: BAR_THICKNESS,
    })),
  };

  return (
    // 4. Apply the dynamic height to a relative wrapper div
    <div style={{ position: 'relative', width: '100%', height: `${dynamicHeight}px` }}>
      <Bar options={options} data={formattedData} />
    </div>
  );
};
