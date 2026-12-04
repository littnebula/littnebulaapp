'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { type GraphCanvasRef, type GraphNode, type GraphEdge, darkTheme } from 'reagraph';

// Dynamically import GraphCanvas to prevent SSR WebGL errors
const GraphCanvas = dynamic(
  () => import('reagraph').then((mod) => mod.GraphCanvas),
  { ssr: false }
);

const nodes: GraphNode[] = [
  { id: 'central', label: 'Ocean', size: 12, fill: '#0284c7' },
  { id: 'waves', label: 'Waves', size: 7, fill: '#38bdf8' },
  { id: 'coral', label: 'Coral Reef', size: 7, fill: '#38bdf8' },
  { id: 'tides', label: 'Tides', size: 7, fill: '#38bdf8' },
  { id: 'marine', label: 'Marine Life', size: 8, fill: '#0ea5e9' },
  { id: 'whales', label: 'Whales', size: 5, fill: '#7dd3fc' },
  { id: 'kelp', label: 'Kelp', size: 5, fill: '#7dd3fc' },
];

const edges: GraphEdge[] = [
  { id: 'e1', source: 'central', target: 'waves', label: 'motion' },
  { id: 'e2', source: 'central', target: 'coral', label: 'ecosystem' },
  { id: 'e3', source: 'central', target: 'tides', label: 'gravity' },
  { id: 'e4', source: 'central', target: 'marine', label: 'contains' },
  { id: 'e5', source: 'marine', target: 'whales', label: 'species' },
  { id: 'e6', source: 'marine', target: 'kelp', label: 'flora' },
  { id: 'e7', source: 'marine', target: 'whales', label: 'biomass' },
];

export default function WordWeb() {
  const graphRef = useRef<GraphCanvasRef | null>(null);

  return (
    // Parent container MUST have an explicit height and relative positioning
    <div style={{ position: 'relative', width: '100%', height: '600px' }}>
      <GraphCanvas
        ref={graphRef}
        nodes={nodes}
        edges={edges}
        labelType="all"
        theme={darkTheme}
        layoutType="forceDirected2d"
        draggable
      />
    </div>
  );
}
