import { notFound } from 'next/navigation';
import { Comment, VisibilityType, Word, WordCloud } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import WordCloudExaminer from '@/components/ViewWordCloudComp';
import { Card, Col, Container, Row } from 'react-bootstrap';
import NotAuthorized from '@/app/not-authorized/page';
import { incrementWordCloudViews, recordWordCloudView } from '@/lib/dbActions';
import Link from "next/link";
import { PencilSquare } from 'react-bootstrap-icons';
import { BookmarkToggleButton } from '@/components/BookmarkToggleButton';
import { stringToHslColor } from '@/lib/WordCloudActions';
import UserProfileLink from '@/components/UserProfileLink';
import type { Viewport } from 'next';

export const viewport: Viewport = {
  width: 1280, // Forces the mobile browser to render a 1280px wide desktop layout
  initialScale: 0.3, // Optional: zooms out initially so the full width fits on screen
};

export default async function ExamineWordCloud({ params }: { params: { id: string | string[] } }) {
  const { id } = await params;
  // Protect the page, only logged in users can access it.
  const session = await auth();
  const currentUser: string = session?.user?.email || ' ';
  const currentUserId: number = +(session?.user?.id || '0');
  const wcID: number = +id;
  const wordcloud: WordCloud | null = await prisma.wordCloud.findUnique({
    where: {
      id: wcID,
    },
  });
  if (!wordcloud) { return notFound() }
  const creatorData = await prisma.user.findUnique({
    where: { id: wordcloud.creatorId }
  })
  if (!creatorData) { return notFound() }
  // console.log(wordcloud.creatorId)
  const isEditor: boolean = wordcloud.editors.includes(currentUser);
  if (wordcloud.visibility == VisibilityType.PRIVATE && currentUser !== wordcloud.owner && !isEditor) {
    return NotAuthorized();
  }
  const words: Word[] = await prisma.word.findMany({
    where: {
      wordcloudId: wordcloud?.id
    },
    orderBy: {
      value: "desc",
    }
  });
  const comments: Comment[] = await prisma.comment.findMany({
    where: {
      wordcloudId: wordcloud?.id
    }
  })
  const bookmarkFound = await prisma.bookmarkedWC.findUnique({
    where: {
      userId_wordcloudId: {
        userId: currentUserId,
        wordcloudId: wcID
      }
    }
  });
  const savedanltcs = await prisma.cloudAnalytics.findUnique({
    where: { wordcloudId: wordcloud.id }
  });
  if (!savedanltcs) {
    return notFound()
  }
  // console.log(`Stored Analytics: ${savedanltcs}, wcId: ${wordcloud.id}`)
  // console.log(bookmarkFound);
  if (!(currentUser == wordcloud.owner || isEditor)) {
    incrementWordCloudViews(wordcloud.id);
  }
  if (currentUser !== ' ') {
    recordWordCloudView(currentUserId, wordcloud.id);
  }
  
  return (
    <main className="min-w-[1280px]">
      <Container>
        <Card className='p-3 my-2 darkcard2'>
          <Row>
            <Col>
              <h1 className="text-wrap text-break">{wordcloud.title}</h1>
              <hr/>
              <UserProfileLink 
              userData={creatorData} 
              fontsize={18}
              icosize={24}
              />
            </Col>
          </Row>
          <Row>
            <Col>
              <h6>({wordcloud.createdAt.toLocaleDateString('en-US')})</h6>
            </Col>
            <Col className="d-flex justify-content-end align-items-center">
              {(currentUser == wordcloud.owner || isEditor) && (
                <Link 
                  key={wordcloud.title} 
                  href={`/edit/${wordcloud.id}`}
                  className='btn btn-solid-grn py-2'
                >
                  <PencilSquare/> Edit
                </Link>
              )}
              {(session?.user) && (
                <BookmarkToggleButton 
                userId={currentUserId}
                wordcloudId={wcID}
                initialIsBookmarked={bookmarkFound? true : false}
                />
              )}
            </Col>
          </Row>
          <Row>
            <Col>
              {/* <h6 className="text-wrap text-break">[{wordcloud.tags.join('] [')}]</h6> */}
              <h5>
                {[...new Set(wordcloud.tags)].map((tag) => (
                  <span 
                  key={tag} 
                  className="badge fs-6"
                  style={{ backgroundColor: stringToHslColor(tag, 70, 40), color: '#ffffff' }}
                  >
                    {tag}
                  </span>
                ))}
              </h5>
              
            </Col>
          </Row>
        </Card>
        <WordCloudExaminer 
        wordclouddata={wordcloud}
        words={words}
        comments={comments}
        analytics={savedanltcs}
        />
      </Container>
    </main>
  );
}
