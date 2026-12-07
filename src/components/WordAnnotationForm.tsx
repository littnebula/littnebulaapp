'use client';

import { useSession } from 'next-auth/react';
import { Form } from 'react-bootstrap';
import { useForm, FieldErrors } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { setWordAnnotation } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { AnnotatingWord } from '@/lib/validationSchemas';

interface CommentFormValues {
  id: number,
  annot?: string | null,
}

const WordAnnotationForm = ({ wordId, currentAnnot }: { wordId: number, currentAnnot?: string | null }) => {
  const { data: session, status } = useSession();
//   const currentUser = session?.user?.email || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(AnnotatingWord),
  });

  if (status === 'loading') {
    return <LoadingSpinner />;
  }

  const onSubmit = async (data: CommentFormValues) => {
    // console.log(data);
    await setWordAnnotation(
      data.id,
      data.annot
    );
  };

  const onError = (formErrors: FieldErrors<CommentFormValues>) => {
    console.log('Validation failed:', formErrors);
  };

  return (
        <Form onSubmit={handleSubmit(onSubmit, onError)}>
          <Form.Group>
            <input
              type="text"
              {...register('annot')}
              className={`form-control ${errors.annot ? 'is-invalid' : ''} bg-dark text-light`}
              placeholder="Insert custom Google search query..."
              defaultValue={currentAnnot?? ''}
            />
            <input type="hidden" {...register('id')} value={wordId} />
            <div className="invalid-feedback">{errors.annot?.message}</div>
          </Form.Group>
          <button type="submit" hidden />
        </Form>
  );
};

export default WordAnnotationForm;
