import { notFound } from 'next/navigation';
import { Word, WordCloud } from '@prisma/client';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import EditWordCloudForm from '@/components/EditWordCloudForm';
import { Container, Row } from 'react-bootstrap';
import OperateWordCloudForm from '@/components/OperateWordCloudForm';
import DeleteWordCloudButton from '@/components/DeleteWordCloudButton';
import Link from 'next/link';
import WordPaginate from '@/components/PaginateWordsFromCloud';


export default async function EditWordCloudPage({ params }: { params: { id: string | string[] } }) {
  const { id } = await params;
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const editID: number = +id;
  const usermail: string = session?.user?.email || ' ';
  const wordcloud: WordCloud | null = await prisma.wordCloud.findUnique({
    where: {
      id: editID,
    },
  });
  if (!wordcloud) {
    return notFound();
  }
  const words: Word[] = await prisma.word.findMany({
    where: {
      wordcloudId: editID,
    },
    orderBy: {
      value: "desc",
    }
  })
  const wordcloudColor: string = `hsl(${wordcloud.displayColorHue} ${wordcloud.displayColorSat}% ${wordcloud.displayColorLit}%)`;
  return (
    <main>
      <Container className='p-2'>
        <Row>
          <Container className='mx-5'>
            <Link
            href={`/examine/${wordcloud.id}`}
            className='btn btn-gradient-grn'
            style={{
              background: `linear-gradient(170deg, ${wordcloudColor}, #00102916)`,
              borderColor: wordcloudColor,
            }}
            >
              Return to Territory View
            </Link>
          </Container>
        </Row>
        <Row className='mx-5'>
          <EditWordCloudForm wc={wordcloud} />
        </Row>
        <Row className='mx-5'>
          <OperateWordCloudForm wc={wordcloud} cloudwords={words.slice(0, wordcloud.displayCount)} />
          <WordPaginate words={words} sourceTotal={0}/>
        </Row>
        <Row xs='auto' className='mx-2'>
          {(usermail === wordcloud.owner) && (
            <Container className=''>
              <DeleteWordCloudButton wordcloudId={wordcloud.id}/>
            </Container>
          )}
        </Row>
      </Container>
    </main>
  );
}
