'use client';
import { truncateString } from '@/lib/WordCloudActions';
import { Comment } from '@prisma/client';
import Link from 'next/link';
import { ListGroup } from 'react-bootstrap';

/* Renders a single row in the Listgroup section in contactcards. */
const CommentItem = ({ comment }: { comment: Comment }) => (
  <ListGroup.Item>
    <p>{comment.comment}</p>
    <p className="fw-lighter">
      <Link
            href={`/user/${comment.userId}`}
            className="text-info text-decoration-none position-relative z-2 text-light"
          >
            {truncateString(comment.owner, 16)}
      </Link>({comment.timestamp.toLocaleDateString('en-US')})</p>
  </ListGroup.Item>
);

export default CommentItem;