

import WordWeb from '@/components/wordWebDisplay';
import { Container, Row } from 'react-bootstrap';
import { GraphEdge, GraphNode } from 'reagraph';

const nodes: GraphNode[] = [
  { id: 'central', label: 'Ocean', size: 20, fill: '#0284c7', data: { cloud: `Title \n(0)`} },
  { id: 'waves', label: 'Waves', size: 7, fill: '#38bdf8', data: { cloud: `Title \n(0)`} },
  { id: 'coral', label: 'Coral Reef', size: 7, fill: '#38bdf8', data: { cloud: `Title (1)`} },
  { id: 'tides', label: 'Tides', size: 7, fill: '#38bdf8', data: { cloud: `Title (1)`} },
  { id: 'marine', label: 'Marine Life', size: 8, fill: '#0ea5e9', data: { cloud: `Title (2)`} },
  { id: 'whales', label: 'Whales', size: 5, fill: '#7dd3fc', data: { cloud: `Title (1)`} },
  { id: 'kelp', label: 'Kelp', size: 5, fill: '#7dd3fc', data: { cloud: `Title (1)`} },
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

/** The Home page. */
const Home = async () => {
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row>
        <h1 className="text-2xl font-bold mb-4">Word Web Visualization</h1>
        <Container fluid className='m-10 w-3/4'>
          <WordWeb
          webnodes={nodes}
          weblinks={edges}
          />
        </Container>
      </Row>
    </Container>
  </main>
)};

export default Home;