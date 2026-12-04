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
    tooltip: {
      // 1. Increase internal spacing around the tooltip text
      padding: 14, // Use a number for all sides, or { top: 12, bottom: 12, left: 16, right: 16 }
      
      // 2. Increase the header text size (the axis/category label)
      titleFont: {
        size: 16,
        weight: "bold",
      },
      titleMarginBottom: 8, // Space between title and data rows

      // 3. Increase the dataset value text size
      bodyFont: {
        size: 15,
      },
      bodySpacing: 6, // Vertical space between multiple datasets in the tooltip

      // 4. Scale up the colored legend square next to the label
      boxWidth: 14,
      boxHeight: 14,
      boxPadding: 6, // Space between the color square and text

      // 5. Optional: Make the corners rounder and pointer caret larger
      cornerRadius: 8,
      caretSize: 8,
    },
  },
  scales: {
    r: {
      beginAtZero: true,
      max: 10,
      // 1. Outer category labels (e.g., "Frontend", "Backend")
      pointLabels: {
        display: true,
        color: "#f8fafc",
        font: {
          size: 18,
          weight: "bold",
        },
      },
      // 2. Concentric web rings
      grid: {
        color: "rgba(255, 255, 255, 0.53)",
      },
      // 3. Radial spokes radiating from the center to each label
      angleLines: {
        color: "rgba(255, 255, 255, 0.24)",
      },
      // 4. Scale numbers (0, 1, 2... 10)
      ticks: {
        display: true,
        stepSize: 2,
        color: "#dadada",
        backdropColor: "transparent", // Removes the default white pill behind numbers
      },
    },
  },
  elements: {
    point: {
      radius: 4,       // Visible dot size
      hoverRadius: 7,  // Dot size when hovered
      hitRadius: 15,   // Invisible hover trigger radius in pixels
    },
  }
  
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
