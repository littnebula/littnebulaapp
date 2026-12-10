"use client";

import { clamp, inverseLerp, WCAnalytics } from "@/lib/WordCloudActions";
import { CloudAnalytics, WordCloud } from "@prisma/client";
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

const labelDescriptions: Record<string, string> = {
  Focus: "The Degree of disparity between the Frequencies of Words in the Cloud",
  Variety: "The Ratio of the Unqiue Words count to the Total Word count",
  Complexity: "The Adjusted Average of Word character lengths compared to a threshold",
  Mass: "The Total Source text Word count compared to exponential thresholds",
  Sampling: "The Ratio of the Word count in the Cloud to the Total Word count"
  // Add your other radar axis labels here
};



export default function RadarChart({
  data,
  showlegend = true,
  showtooltip = true,
  showlabels = true,
  }: {
    data: ChartData<'radar'>;
    showlegend?: boolean;
    showtooltip?: boolean;
    showlabels?: boolean;
  }) {
  const options: ChartOptions<"radar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showlegend,
        labels: {
          color: "#e2e8f0", // Legend text color
          font: {
            size: 16, // Default is 12 (in pixels)
            weight: 'bold', // Optional
          },
        },
      },
      tooltip: {
        enabled: showtooltip,
        padding: 14,
        titleFont: { size: 16, weight: "bold" },
        titleMarginBottom: 8,
        bodyFont: { size: 15 },
        bodySpacing: 6,
        boxWidth: 14,
        boxHeight: 14,
        boxPadding: 6,
        cornerRadius: 8,
        caretSize: 8,
        callbacks: {
          afterTitle: (items) => {
            const label = items[0]?.label ?? "";
            return labelDescriptions[label] ?? "";
          },
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 5,
        // 1. Outer category labels (e.g., "Frontend", "Backend")
        pointLabels: {
          display: showlabels,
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
          stepSize: 1,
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
  return (
    <div
      className="flex-grow-1 position-relative w-100 h-100"
      style={{ minHeight: 0, minWidth: 0 }}
    >
        <Radar data={data} options={options} />
    </div>
  );
}

export function generateRadarChartData(wc: WordCloud, analytics: WCAnalytics | CloudAnalytics) {
  return {
    label: wc.title,
    data: getRawTraitsData(wc, analytics),
    backgroundColor: `hsla(${wc.displayColorHue}, ${wc.displayColorSat}%, ${wc.displayColorLit *0.7}%, 60%)`,
    borderColor: `hsl(${wc.displayColorHue} ${wc.displayColorSat}% ${wc.displayColorLit}%)`,
    pointBackgroundColor: `hsl(${wc.displayColorHue} ${wc.displayColorSat}% ${wc.displayColorLit}%)`,
    borderWidth: 1.5,
  }
}

export function getRawTraitsData(wc: WordCloud, analytics: WCAnalytics | CloudAnalytics): number[] {
  // console.log(analytics)
  const massThresholds: number[] = [200, 700, 1600, 2800, 5000, 7000]
  const traitsData: number[] = []
  let massTracker: number = 0;
  // Focus: the steepness of the count distribution of cloud words 0; ~0.01 5: 6
  traitsData.push(clamp(inverseLerp(0.01, 6.0, analytics.cloudslope)) *5.0);
  // Variety: percentage of unique words to total words; 0: <5%, 5: >= 88%
  traitsData.push(clamp(inverseLerp(5, 88, analytics.uniquepercent)) *5.0);
  // Complexity: cloud average length - (0.4*word average length); 0: <= 1, 5 >= 17
  traitsData.push(clamp(inverseLerp(1.0, 12.0, (analytics.cloudcharavg - (0.4*analytics.wordcharavg)))) *5.0);
  // Mass: source text total word count; 0 <= 200, 1 <= 700, 2 <= 1600, 3 <= 2800, 4 <= 5000 5 <= 7000
  for (let i = 1; i < massThresholds.length; i++) {
    if (analytics.totalwordcount <= massThresholds[i]) {
      massTracker += clamp(inverseLerp(massThresholds[i-1], massThresholds[i], analytics.totalwordcount))
    } else { massTracker += 1 }
  };
  traitsData.push(massTracker);
  // Sampling: percentage of words in cloud out of total; 0 < 1%, 5 >= 30%
  traitsData.push(clamp(inverseLerp(1, 30, analytics.cloudvaluepercent)) *5.0)
  return traitsData;
}

