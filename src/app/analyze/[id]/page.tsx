import { notFound } from 'next/navigation';
import { VisibilityType, Word, } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { Card, Col, Container, Row } from 'react-bootstrap';
import NotAuthorized from '@/app/not-authorized/page';
import AnalyzerMainComponent from '@/components/AnalyzerMainComp';
import Link from 'next/link';
import { PencilSquare } from 'react-bootstrap-icons';
import { stringToHslColor } from '@/lib/WordCloudActions';

export default async function AnalyzeCollection({ params }: { params: { id: string | string[] } }) {
  const { id } = await params;
  // Protect the page, only logged in users can access it.
  const session = await auth();
  const currentUser: string = session?.user?.email || ' ';
  // const currentUserId: number = +(session?.user?.id || '0');
  const collectionId: number = +id;
  const collectionResult = await prisma.collection.findUnique({
    where: { id: collectionId},
    include: {
      dataset: {
        include: {
          wordcloud: {
            include: {
              wordData: true,
            }
          }
        }
      },
      comments: true
    }
  });
  if (!collectionResult) {
    return notFound();
  }
  const { dataset, comments, ...collection } = collectionResult;
  const wordclouds = dataset.map((item) => item.wordcloud);
  const words: Word[][] = dataset.map((item) => item.wordcloud.wordData)
  // console.log(collection)
  const isOwner: boolean = collection.owner === currentUser;
  if (collection.visibility == VisibilityType.PRIVATE && !isOwner) {
    return NotAuthorized();
  }
  
  const alltags: string[] = [];
  wordclouds.forEach(wc => {
    alltags.push(...wc.tags);
  });

  return (
    <main>
      <Container>
        <Container style={{height: '40px'}}/>
        <Card id='darkcard1' className='p-3 my-2'>
          <Row>
            <Col>
              <h2>{collection.title}</h2>
              {/* <h5>[{[...new Set(alltags)].join('] [')}]</h5> */}
              {[...new Set(alltags)].map((tag) => (
                <span 
                key={tag} 
                className="badge fs-6"
                style={{ backgroundColor: stringToHslColor(tag, 70, 40), color: '#ffffff' }}
                >
                  {tag}
                </span>
              ))}
            </Col>
            <Col className='d-flex justify-content-end align-items-center col-md-2'>
              {(isOwner) && (
                <Link 
                  key={collection.title} 
                  href={`/editCollection/${collectionId}`}
                  className='btn btn-solid-grn py-2'
                >
                <PencilSquare/> Edit
                </Link>
              )}
            </Col>
          </Row>
        </Card>
        <AnalyzerMainComponent 
        collData={collection}
        wordclouds={wordclouds}
        words={words}
        comments={comments}
        />
      </Container>
    </main>
  );
}
