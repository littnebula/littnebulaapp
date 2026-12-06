
import MultiTxtUploader from '@/components/FileInputForm';
import { Container, Row } from 'react-bootstrap';

/** The Home page. */
const Home = async () => {
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row>
        <MultiTxtUploader 
        userId={0}
        userEmail='john@foo.com'
        />
      </Row>
      <Row>
        <a
          href="/TerritoryTemplate.txt"
          download="template_starter.txt"
          className="btn btn-primary"
        >
          Download Territory Template
        </a>
      </Row>
    </Container>
  </main>
)};

export default Home;