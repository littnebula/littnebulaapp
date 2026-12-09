'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, Col, Form, Row } from 'react-bootstrap';
import { useForm, FieldErrors } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { addComment, revalidatepage } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { AddCommentSchema } from '@/lib/validationSchemas';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

interface CommentFormValues {
  comment: string;
  userId: number;
  wordcloudId?: number | null;
  collectionId?: number | null;
  reportId?: number | null;
  owner: string;
}

const AddCommentForm = ({ wcid, collid }: { wcid?: number; collid?: number }) => {
  const { data: session, status } = useSession();
  const currentUser = session?.user?.email || '';
  const currentUserId = +(session?.user?.id || '');
  const pathname = usePathname();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: yupResolver(AddCommentSchema),
    defaultValues: {
      comment: '',
      userId: currentUserId,
      owner: currentUser,
      wordcloudId: wcid ?? null,
      collectionId: collid ?? null,
    },
  });

  useEffect(() => {
    reset({
      comment: '',
      owner: currentUser,
      userId: currentUserId,
      wordcloudId: wcid ?? null,
      collectionId: collid ?? null,
    });
  }, [currentUser, currentUserId, wcid, collid, reset]);

  if (status === 'loading') {
    return <LoadingSpinner />;
  }

  if (status === 'unauthenticated') {
    return (
      <Card className="darkcard1">
        <Card.Header>To Add a Comment:</Card.Header>
        <Card.Body>
          <Link href="/auth/signin">Sign In</Link> / <Link href="/auth/signup">Sign Up</Link>
        </Card.Body>
      </Card>
    );
  }

  const onSubmit = async (data: CommentFormValues) => {
    console.log(data);
    await addComment({
      comment: data.comment,
      owner: data.owner,
      userId: data.userId,
      wordcloudId: data.wordcloudId ?? undefined,
      collectionId: data.collectionId ?? undefined,
    });
    await revalidatepage(pathname);
    reset({
      comment: '',
      owner: currentUser,
      wordcloudId: wcid ?? null,
      collectionId: collid ?? null,
    });
  };

  const onError = (formErrors: FieldErrors<CommentFormValues>) => {
    console.log('Validation failed:', formErrors);
  };

  return (
    <Card className="darkcard1">
      <Card.Header>Add a Comment</Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit(onSubmit, onError)}>
          <Form.Group>
            <input
              type="text"
              {...register('comment')}
              className={`form-control ${errors.comment ? 'is-invalid' : ''} bg-dark text-light`}
              placeholder="Your Thoughts..."
            />
            <div className="invalid-feedback">{errors.comment?.message}</div>
          </Form.Group>
          <Form.Group className="form-group">
            <Row className="pt-3">
              <Col>
                <button type="submit" className="btn btn-primary">
                  Submit
                </button>
              </Col>
              <Col>
                {/* <Button
                  type="button"
                  onClick={() => reset()}
                  variant="warning"
                  className="float-right"
                >
                  Reset
                </Button> */}
              </Col>
            </Row>
          </Form.Group>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default AddCommentForm;
