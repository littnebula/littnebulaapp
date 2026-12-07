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

// 1. Register the components required for a vertical bar chart
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const options: ChartOptions<'bar'> = {
  responsive: true,
  indexAxis: 'y',
  plugins: {
    // 1. Modify Legend Labels (color and font size)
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
    // Modify Title Label (color and font size)
    title: {
      display: true,
      text: '',
      color: '#f1f1f1',
      font: {
        size: 18,
      },
    },
  },
  // 2. Modify Scales (axis range, grid lines, and tick labels)
  scales: {
    x: {
      ticks: {
        color: '#c7c7c7', // X-axis label color
        font: {
          size: 12,     // X-axis label size
        },
      },
      grid: {
        display: false,   // Hides vertical grid lines
      },
    },
    y: {
      beginAtZero: true,    // Scale maximum value
      ticks: {
        // stepSize: 2,
        color: '#ffffff', // Y-axis label color
        font: {
          size: 12,     // Y-axis label size
        },
      },
      grid: {
        color: '#e2e8f0', // Horizontal grid line color
      },
    },
  },
};


export const HorizBarChart = ({data}: {data: ChartData<'bar'>}) => {
  // 2. Define typed chart options
  return <Bar options={options} data={data} />;
};
