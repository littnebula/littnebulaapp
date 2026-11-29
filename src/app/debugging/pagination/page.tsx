
import WordPaginate from '@/components/PaginateWordsFromCloud';
import { prisma } from '@/lib/prisma';
import { Container, Row } from 'react-bootstrap';


/** The Home page. */
const Home = async () => {
  const samplewords = await prisma.word.findMany({
    where: { wordcloudId : 7}
  })
  const wc = await prisma.wordCloud.findUnique({
    where: {id: 7},
    select: {sourceTotal: true}
  })
  const tot: number = wc?.sourceTotal || 0;
  return (
  <main>
    <Container id="landing-page" fluid className="py-3">
      <Row>
        <WordPaginate words={samplewords} sourceTotal={tot}/>
      </Row>
    </Container>
  </main>
)};

export default Home;