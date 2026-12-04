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
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: "#e2e8f0", // Legend text color
      },
    },
  },
  scales: {
    r: {
      beginAtZero: true,
      max: 10,
      // 1. Outer category labels (e.g., "Frontend", "Backend")
      pointLabels: {
        color: "#f8fafc",
        font: {
          size: 13,
          weight: "bold",
        },
      },
      // 2. Concentric web rings
      grid: {
        color: "rgba(255, 255, 255, 0.53)",
      },
      // 3. Radial spokes radiating from the center to each label
      angleLines: {
        color: "rgba(255, 255, 255, 0.63)",
      },
      // 4. Scale numbers (0, 1, 2... 10)
      ticks: {
        stepSize: 2,
        color: "#dadada",
        backdropColor: "transparent", // Removes the default white pill behind numbers
      },
    },
  },
};

export default function RadarChart({data}: {data: ChartData<'radar'>}) {
  return (
    <div
      className="flex-grow-1 position-relative w-100 h-100"
      style={{ minHeight: 0, minWidth: 0 }}
    >
        <Radar data={data} options={options} />
    </div>
  );
}
