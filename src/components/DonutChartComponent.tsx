"use client";

import { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
  Plugin,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";
import DynamicIcon from "./DynamicIconDisplay";
import { CloudAnalytics, WordCloud } from "@prisma/client";
import { WCAnalytics } from "@/lib/WordCloudActions";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function DonutChart({ 
  data, 
  iconstyle, 
  iconsize,
  cutout = 60,
  showlegend = true,
  showtooltip = true,
  }: { 
    data: ChartData<"doughnut">, 
    iconstyle: string, 
    iconsize: number,
    cutout?: number,
    showlegend?: boolean, 
    showtooltip?: boolean, 
  }) {
  const [center, setCenter] = useState<{ x: number; y: number } | null>(null);
  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: `${cutout}%`,
    plugins: {
      legend: {
        display: showlegend,
        position: "bottom",
        labels: {
          color: "#ffffff",
          font: {
            size: 16,
          },
        },
      },
      tooltip: {
        enabled: showtooltip,
        padding: 14,
        titleFont: {
          size: 16,
          weight: "bold",
        },
        titleMarginBottom: 8,
        bodyFont: {
          size: 15,
        },
        bodySpacing: 6,
        boxWidth: 14,
        boxHeight: 14,
        boxPadding: 6,
        cornerRadius: 8,
        caretSize: 8,
      },
    },
  };
  // Plugin to calculate the exact center of the donut ring (ignoring the legend)
  const centerTrackerPlugin: Plugin<"doughnut"> = useMemo(
    () => ({
      id: "centerTracker",
      afterLayout(chart) {
        const { left, right, top, bottom } = chart.chartArea;
        const x = (left + right) / 2;
        const y = (top + bottom) / 2;

        setCenter((prev) =>
          prev && prev.x === x && prev.y === y ? prev : { x, y }
        );
      },
    }),
    []
  );

  return (
    <div
      className="flex-grow-1 position-relative w-100 h-100"
      style={{ minHeight: 0, minWidth: 0 }}
    >
      <Doughnut data={data} options={options} plugins={[centerTrackerPlugin]} />

      {center && (
        <div
          style={{
            position: "absolute",
            left: center.x,
            top: center.y,
            transform: "translate(-50%, -50%)",
            pointerEvents: "none", // Prevents the icon from blocking chart hover tooltips
          }}
        >
          <DynamicIcon name={iconstyle} size={iconsize} color="#ffffff" />
        </div>
      )}
    </div>
  );
}

export function generateCloudDonutChartData(wcdata: WordCloud, analytics: WCAnalytics | CloudAnalytics) {
  const remainderCount: number = Math.max((analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal), 0);
  const remainderPercent: number = remainderCount / analytics.totalwordcount *100;
  const piedata: ChartData<"doughnut"> = {
    labels: [
      `Cloud [${(analytics.cloudvaluepercent).toFixed(2)}%]`,
      `Remainder [${(remainderPercent).toFixed(2)}%]`,
      `Ignored [${(analytics.ignoredvaluepercent).toFixed(2)}%]`
    ],
    datasets: [
      {
        label: "Word Count",
        data:[analytics.cloudtotalvalue, remainderCount, analytics.ignoredvaluetotal],
        backgroundColor: [
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.9}%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.2}% 60%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.5}% ${wcdata.displayColorLit *0.5}%)`,
        ],
        borderColor: [
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit}%)`,
          `hsl(${wcdata.displayColorHue} 100% 100%)`,
          `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.7}% ${wcdata.displayColorLit}%)`,
        ],
        borderWidth: 2,
      },
    ],
  };
  return piedata;
}
