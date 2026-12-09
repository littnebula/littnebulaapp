'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { type GraphCanvasRef, type GraphNode, type GraphEdge, darkTheme } from 'reagraph';
import { Text } from '@react-three/drei';
import { Word, WordCloud } from '@prisma/client';

export interface webdataformat {
  nodes: GraphNode[],
  edges: GraphEdge[]
}

export function generateWebData(wordclouds: WordCloud[], words: Word[][]): webdataformat {
  const result: webdataformat = {nodes: [], edges: []};
  const wordconnections: Record<string, number[]> = {}
  // { id: 'central', label: 'Ocean', size: 20, fill: '#0284c7', data: { cloud: `Title (0)`} },
  for (let i = 0; i < wordclouds.length; i++) {
    for (let j = 0; j < Math.min(wordclouds[i].displayCount, words[i].length); j++) {
      result.nodes.push({ 
        id: `${words[i][j].text}/${i}`, // key format for word connections formatting
        label: words[i][j].text, 
        size: words[i][j].value,
        fill: `hsl(${wordclouds[i].displayColorHue}, ${wordclouds[i].displayColorSat}%, ${(wordclouds[i].displayColorLit *0.8)}%)`,
        // fill: '#0284c7',
        data: { cloud: `${wordclouds[i].title} \n(${wordclouds[i].owner}) / [${wordclouds[i].id}]`}
      })
      if (!Object.hasOwn(wordconnections, words[i][j].text)) {
        wordconnections[words[i][j].text] = [i]
      } else {
        wordconnections[words[i][j].text].push(i)
      }
    }
  }
  // { id: 'e1', source: 'central', target: 'waves', label: 'motion' },
  let edgeid: number = 0;
  Object.keys(wordconnections).forEach((key) => {
    if (wordconnections[key].length > 1) {
      for (let i = 0; i < wordconnections[key].length -1; i++) {
        for (let j = i+1; j < wordconnections[key].length; j++ ) {
          result.edges.push({
            id: `${edgeid}`,
            source: `${key}/${wordconnections[key][i]}`,
            target: `${key}/${wordconnections[key][j]}`,
            fill: '#868686', // Sets individual edge color (hex, rgb, or hsl)
            size: 1, 
          })
          edgeid++;
        }
        
      }
    }
  });
  return result;
}


// Dynamically import GraphCanvas to prevent SSR WebGL errors
const GraphCanvas = dynamic(
  () => import('reagraph').then((mod) => mod.GraphCanvas),
  { ssr: false }
);

export default function WordWeb({webnodes, weblinks}: {webnodes: GraphNode[], weblinks: GraphEdge[]}) {
  const graphRef = useRef<GraphCanvasRef | null>(null);

  return (
    // Parent container MUST have an explicit height and relative positioning
    <div style={{ position: 'relative', width: '100%', height: '460px' }}>
      <GraphCanvas
        ref={graphRef}
        nodes={webnodes}
        edges={weblinks}
        theme={darkTheme}
        labelType="none"
        layoutType="forceDirected2d"
        edgeArrowPosition="none"
        minNodeSize={10}
        maxNodeSize={50}
        // 3. Keep nodes close together so the camera stays zoomed in
        layoutOverrides={{
          linkDistance: 120,
          nodeStrength: -300,
        }}
        draggable
        clusterAttribute="cloud"
        minDistance={200}   // Maximum zoom-in (smaller number = closer to nodes)
        maxDistance={8000}  // Maximum zoom-out (larger number = farther from nodes)
        renderNode={({ node, size, color, opacity, active }) => (
          <group>
            {/* Node Circle/Sphere */}
            <mesh>
              <circleGeometry args={[size, 32]} />
              <meshBasicMaterial
                color={active ? '#7a7a7a' : color}
                transparent
                opacity={opacity}
              />
            </mesh>

            {/* Centered Label */}
            {node.label && (
              <Text
                position={[0, 0, 1]} // Slightly positive Z keeps text in front of the node mesh
                fontSize={size * 0.45}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                maxWidth={size * 1.8}
                textAlign="center"
              >
                {node.label}
              </Text>
            )}
          </group>
        )}
      />
    </div>
  );
}
