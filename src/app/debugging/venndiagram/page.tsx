

import WordWeb from '@/components/wordWebDisplay';
import { Container, Row } from 'react-bootstrap';


/** The Home page. */
const Home = async () => {
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row>
        <h1 className="text-2xl font-bold mb-4">Word Web Visualization</h1>
        <Container className='m-10'>
          <WordWeb />
        </Container>
      </Row>
    </Container>
  </main>
)};

export default Home;