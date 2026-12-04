'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { type GraphCanvasRef, type GraphNode, type GraphEdge, darkTheme } from 'reagraph';
import { Text } from '@react-three/drei';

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
          nodeStrength: -250,
        }}
        draggable
        clusterAttribute="cloud"
        renderNode={({ node, size, color, opacity, active }) => (
          <group>
            {/* Node Circle/Sphere */}
            <mesh>
              <circleGeometry args={[size, 32]} />
              <meshBasicMaterial
                color={active ? '#b9b9b9' : color}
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
