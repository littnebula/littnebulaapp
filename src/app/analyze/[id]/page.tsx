import { CloudAnalytics, VisibilityType, Word, } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { Card, Col, Container, Row } from 'react-bootstrap';
import NotAuthorized from '@/app/not-authorized/page';
import AnalyzerMainComponent from '@/components/AnalyzerMainComp';
import Link from 'next/link';
import { PencilSquare } from 'react-bootstrap-icons';
import { stringToHslColor } from '@/lib/WordCloudActions';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { deleteCollection, incrementCollectionViews, recordCollectionView } from '@/lib/dbActions';
import { BookmarkToggleButton } from '@/components/BookmarkToggleButton';
import NotFound from '@/app/not-found';

export default async function AnalyzeCollection({ params }: { params: { id: string | string[] } }) {
  const { id } = await params;
  // Protect the page, only logged in users can access it.
  const session = await auth();
  const currentUser: string = session?.user?.email || ' ';
  const currentUserId: number = +(session?.user?.id || '0');
  const collectionId: number = +id;
  const collectionResult = await prisma.collection.findUnique({
    where: { id: collectionId},
    include: {
      dataset: {
        include: {
          wordcloud: {
            include: {
              wordData: true,
              analytics: true,
            }
          }
        }
      },
      comments: true
    }
  });
  if (!collectionResult) {
    return NotFound();
  }
  const { dataset, comments, ...collection } = collectionResult;
  const creatorData = await prisma.user.findUnique({
    where: { id: collection.userId }
  })
  const { displayColorHue: h = 0, displayColorSat: s = 0, displayColorLit: l = 0 } = creatorData ?? {};
  const creatorColor = `hsla(${h} ${s}% ${l *0.7}% /${30}%)`;
  const wordclouds = dataset.map((item) => item.wordcloud);
  const words: Word[][] = dataset.map((item) => item.wordcloud.wordData)
  const analytics: CloudAnalytics[] = dataset.flatMap((item) =>
    item.wordcloud.analytics ? [item.wordcloud.analytics] : []
  );
  // console.log(analytics)
  const isOwner: boolean = collection.owner === currentUser;
  const isEditor: boolean = collection.editors.includes(currentUser);
  if (collection.visibility == VisibilityType.PRIVATE && currentUser !== collection.owner && !isEditor) {
    return NotAuthorized();
  }
  if (wordclouds.length < 2) {
    await deleteCollection(collectionId);
    return NotFound();
  }
  
  const alltags: string[] = [];
  wordclouds.forEach(wc => {
    alltags.push(...wc.tags);
  });

  const bookmarkFound = await prisma.bookmarkedColl.findUnique({
    where: {
      userId_collectionId: {
        userId: currentUserId,
        collectionId: collectionId
      }
    }
  })

  if (!(currentUser == collection.owner || isEditor)) {
    incrementCollectionViews(collectionId);
  }
  if (currentUser !== ' ') {
    recordCollectionView(currentUserId, collectionId);
  }

  return (
    <main>
      <Container>
        <Container style={{height: '40px'}}/>
        <Card id='darkcard1' className='p-3 my-2'>
          <Row>
            <Col>
              <h1 className="text-wrap text-break">{collection.title}</h1>
              <hr/>
            </Col>
          </Row>
          <Row>
            <Col>
              <Link href={`/user/${collection.userId}`} className="text-decoration-none">
                <Card 
                className='px-2'
                style={{backgroundColor: creatorColor, borderColor: creatorColor, width: 'fit-content'}}>
                  <span className='text-white' >
                    <DynamicIcon
                    name={creatorData?.displayIcon || 'user'}
                    size={30}/>
                    {collection.owner}
                  </span>
                </Card>
              </Link>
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
              {(session?.user) && (
                <BookmarkToggleButton 
                userId={currentUserId}
                collectionId={collectionId}
                initialIsBookmarked={bookmarkFound? true : false}
                />
              )}
            </Col>
          </Row>
          <Row>
            <Col>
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
          </Row>
        </Card>
        <AnalyzerMainComponent 
        collData={collection}
        wordclouds={wordclouds}
        words={words}
        analytics={analytics}
        comments={comments}
        />
      </Container>
    </main>
  );
}
