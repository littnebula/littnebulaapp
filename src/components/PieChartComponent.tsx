"use client";

import React from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
} from "chart.js";
import { Pie } from "react-chartjs-2";

// 1. Register required Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);


// 3. Configure responsiveness and layout options
const options: ChartOptions<"pie"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        color: "#ffffff",
        font: {
        size: 16,
        }
      }
    },
  },
};

export default function ChartJsPie({data}: {data: ChartData<'pie'>}) {
  return (
    <div className="relative w-full h-80">
      <Pie data={data} options={options} />
    </div>
  );
}
