'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Card, Col, Container, Form, Row } from 'react-bootstrap';
import { Resolver, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { WordCloud } from '@prisma/client';
import swal from 'sweetalert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { createCollection } from '@/lib/dbActions';
import { CreateCollectionSchema } from '@/lib/validationSchemas';
import CheckboxWCForm, { CheckboxOption } from './CheckboxWCSelector';
import IconSelect from './IconSelectForm';
import Link from 'next/link';

interface CollectionFormValues {
  title: string;
  description: string;
  visibility: string;
  wordcloudIds: number[];
  trendingWords: string,
  displayIcon: string,
  owner: string;
  userId: number;
}

const AddCollectionForm = ({ wc }: { wc: WordCloud[] }) => {
  const [wcIds, setWCIds] = useState<number[]>([]);
  const [selectedIcon, setSelectedIcon] = useState('cloudy');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: session, status } = useSession();

  const currentUser = session?.user?.email || '';
  const currentUserId = session?.user?.id ? Number(session.user.id) : 0;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CollectionFormValues>({
    resolver: yupResolver(CreateCollectionSchema) as unknown as Resolver<CollectionFormValues>,
    defaultValues: {
      title: '',
      description: '',
      visibility: 'PUBLIC',
      wordcloudIds: [],
      trendingWords: '',
      displayIcon: 'cloudy',
      owner: '',
      userId: 0,
    },
  });

  useEffect(() => {
    if (currentUser) {
      setValue('owner', currentUser);
    }
    if (currentUserId) {
      setValue('userId', currentUserId);
    }
  }, [currentUser, currentUserId, setValue]);

  if (status === 'loading') {
    return <LoadingSpinner />;
  }

  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }

  const wcIdSet = new Set<number>();
  
  const datasetOptions: CheckboxOption[] = wc.filter((wc) => {
    if (wcIdSet.has(wc.id)) return false;
    wcIdSet.add(wc.id)
    return true
  }).map((cloud) => ({
    id: cloud.id,
    label: cloud.title,
  }));

  const onSubmit = async (data: CollectionFormValues) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await createCollection({
      ...data,
      });
      await swal('Success', 'Your Cluster has been made', 'success', {
        timer: 2000,
      });
    } catch (error) {
      console.error("Error Organizing Territories into Clusters:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setWCIds([]);
    reset({
      title: '',
      description: '',
      visibility: 'PUBLIC',
      wordcloudIds: [],
      trendingWords: '',
      displayIcon: 'cloudy',
      owner: currentUser,
      userId: currentUserId,
    });
  };

  return (
    <Container className="py-3">
      <Row className="justify-content-center">
        <Col md>
          <Col className="text-center">
            <h2>Create a New Cluster</h2>
          </Col>
          <Card className="darkcard1">
            <Card.Body>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-3" controlId="collectionTitle">
                  <Form.Label>Title</Form.Label>
                  <input
                    id="collectionTitle"
                    type="text"
                    {...register('title')}
                    className={`form-control ${errors.title ? 'is-invalid' : ''} bg-dark text-light`}
                  />
                  <div className="invalid-feedback">{errors.title?.message}</div>
                </Form.Group>

                <Form.Group className="mb-3" controlId="collectionDescription">
                  <Form.Label>Description</Form.Label>
                  <textarea
                    id="collectionDescription"
                    rows={7}
                    {...register('description')}
                    className={`form-control ${errors.description ? 'is-invalid' : ''} bg-dark text-light`}
                  />
                  <div className="invalid-feedback">{errors.description?.message}</div>
                </Form.Group>

                <Form.Group className="mb-3" controlId="collectionVisibility">
                  <Form.Label>Visibility</Form.Label>
                  <select
                    id="collectionVisibility"
                    {...register('visibility')}
                    className={`form-control ${errors.visibility ? 'is-invalid' : ''} bg-dark text-light`}
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="RESTRICTED">Restricted</option>
                    <option value="PRIVATE">Private</option>
                  </select>
                  <div className="invalid-feedback">{errors.visibility?.message}</div>
                </Form.Group>
                <Form.Group>
                  <Form.Label>Words To Analyze for Trends</Form.Label>
                  <input
                    type='text'
                    {...register('trendingWords')}
                    className={`form-control ${errors.trendingWords ? 'is-invalid' : ''} bg-dark text-light`}
                    maxLength={300}
                    placeholder='Words separated by spaces...'
                  />
                  <div className="invalid-feedback">{errors.trendingWords?.message}</div>
                </Form.Group>
                <Row>
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label>Word Clouds</Form.Label>
                      <CheckboxWCForm
                        options={datasetOptions}
                        selectedIds={wcIds}
                        onChange={(updatedIds) => {
                          setWCIds(updatedIds);
                          setValue('wordcloudIds', updatedIds, { shouldValidate: true });
                        }}
                      />
                      {errors.wordcloudIds && (
                        <div className="text-danger small mt-1">
                          {errors.wordcloudIds.message}
                        </div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col>
                    <h5>Display Icon</h5>
                    <IconSelect
                      name="displayIcon"
                      value={selectedIcon}
                      onChange={(icon) => {
                        setSelectedIcon(icon)
                        setValue('displayIcon', icon, { shouldValidate: true, shouldDirty: true });
                      }}
                      
                      columns={12}
                    />
                  </Col>
                </Row>

                {Object.keys(errors).length > 0 && (
                  <div className="alert alert-danger mt-3">
                    <strong>Errors:</strong>
                    <ul className="mb-0">
                      {Object.entries(errors).map(([field, error]) => (
                        <li key={field}>
                          {field}: {String(error?.message ?? 'Invalid value')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Form.Group className="form-group">
                  <Row className="pt-3">
                    <Col xs='auto'>
                      <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                      style={{
                        background: `linear-gradient(180deg, #ff6f00, #5d06006c)`,
                        borderColor: '#ffbb00',
                      }}
                      >
                        {isSubmitting ? "Forming Cluster..." : "Form Cluster"}
                      </button>
                    </Col>
                    <Col>
                      <button
                        type="button"
                        onClick={() => handleReset()}
                        disabled={isSubmitting}
                      className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2 float-right"
                      style={{
                        background: `linear-gradient(180deg, #e1ff00, #5d2f0039)`,
                        borderColor: '#e1ff00',
                      }}
                      >
                        Reset
                      </button>
                    </Col>
                    <Col>
                      {isSubmitting ? (
                        <button className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2 float-end" disabled
                        style={{
                          background: `linear-gradient(180deg, #633183, #5d005c39)`,
                          borderColor: '#662676',
                        }}>
                          Add Many Territories
                        </button>
                      ) : (
                        <Link 
                        className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                        style={{
                          background: `linear-gradient(180deg, #9d00ff, #5d005c39)`,
                          borderColor: '#cc00ff',
                        }}
                        href="/addByFiles">
                          Add Many Territories
                        </Link>
                      )}
                    </Col>
                  </Row>
                </Form.Group>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AddCollectionForm;
