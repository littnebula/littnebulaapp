import { Col, Container, Row } from 'react-bootstrap';

/** The Footer appears at the bottom of every page. Rendered by the App Layout component. */
const Footer = () => (
  <footer className="mt-auto py-3 bg-dark gradient-footer">
    <Container>
      <Row>
        <Col className="text-center">
          Visit our Homepage:
          <br />
          <a href="https://littnebula.github.io/">LittNebula Organization</a>
          <hr/>
          Department of Information and Computer Sciences
          <br />
          University of Hawaii
          <br />
          Honolulu, HI 96822
        </Col>
        <Col className="text-center">
          Contact us: 
          <br />
          LitteraNebulaTeam@gmail.com
          <hr/>
          <a href='/legalNotice'>Legal Disclaimer</a>
        </Col>
      </Row>
    </Container>
  </footer>
);

export default Footer;
