"use client";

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
};

export default function PieChart({data}: {data: ChartData<'pie'>}) {
  return (
    <div
      className="flex-grow-1 position-relative w-100 h-100"
      style={{ minHeight: 0, minWidth: 0 }}
    >
      <Pie data={data} options={options} />
    </div>
  );
}
