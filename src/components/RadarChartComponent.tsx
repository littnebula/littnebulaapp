"use client";

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Radar } from "react-chartjs-2";

// 1. Register the exact modules needed for a Radar chart
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const options: ChartOptions<"radar"> = {
  responsive: true,
  maintainAspectRatio: false, // Allows the chart to fill its parent container height
  scales: {
    r: {
      beginAtZero: true,
      max: 100,
      ticks: {
        stepSize: 20,
      },
    },
  },
};

export default function RadarChart({data}: {data: ChartData<'radar'>}) {
  return (
    // Explicit height is required when maintainAspectRatio is false
    <div className="w-full">
      <Radar data={data} options={options} />
    </div>
  );
}
