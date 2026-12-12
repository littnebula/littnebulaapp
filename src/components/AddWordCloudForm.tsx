'use client';
import { useSession } from 'next-auth/react'; // v5 compatible
import { Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import swal from 'sweetalert';
import { redirect } from 'next/navigation';
import { addNewWordCloud } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { GenerateWordCloudSchema } from '@/lib/validationSchemas';
import { getSupportedLocales, languageSet } from '@/lib/WordCloudActions';
import { JSX } from 'react/jsx-runtime';
import { useState } from 'react';
import IconSelect from './IconSelectForm';
import Link from 'next/link';

const onSubmit = async (data: { 
  sourceText: string; 
  bibliography: string;
  language: string;
  title: string;
  description: string;
  tags: string;
  visibility: string;
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
  owner: string;
  creatorId: number;
  filterstyle: string;
  }) => {
  console.log(`onSubmit data: ${JSON.stringify(data, null, 2)}`);
  await addNewWordCloud(data);
  swal('Success', 'Your Territory has been created', 'success', {
    timer: 2000,
  });
};

const AddWordCloudForm: React.FC = () => {
  const [hue, setHue] = useState(() => {
    return Math.floor(Math.random() * (359 - 0 + 1));
  });
  const [sat, setSat] = useState(() => {
    return Math.floor(Math.random() * (100 - 80 + 1) + 80);
  });
  const [lit, setLit] = useState(() => {
    return Math.floor(Math.random() * (70 - 50 + 1) + 50);
  });
  const [selectedIcon, setSelectedIcon] = useState('cloud');

  const { data: session, status } = useSession();
  // console.log('AddWordCloudForm', status, session);
  const currentUser = session?.user?.email || '';
  const currentUserId = session?.user?.id || '';
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(GenerateWordCloudSchema),
    defaultValues: {
      displayIcon: 'cloud'
    }
  });
  if (status === 'loading') {
    return <LoadingSpinner />;
  }
  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }

  const langOptions: JSX.Element[] | null | undefined = [];
  getSupportedLocales().forEach((tag) => {
    langOptions.push(
      <option key={tag} value={tag}>{languageSet[tag]}</option>
    )
  })

  return (
    <Container className="py-3">
      <Row className="justify-content-center">
        <Col md>
          <Col className="text-center">
            <h2>Embark on Voyage, Start a new Territory</h2>
          </Col>
          <Card className="darkcard1">
            <Card.Body>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Row>
                  <Form.Group>
                    <Form.Label>Source Text</Form.Label>
                    <textarea
                      {...register('sourceText')}
                      className={`form-control ${errors.sourceText ? 'is-invalid' : ''} bg-dark text-light`}
                      rows={9}
                      id='sourcetextinput'
                    />
                    <div className="invalid-feedback">{errors.sourceText?.message}</div>
                  </Form.Group>
                </Row>
                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>Language</Form.Label>
                      <select {...register('language')} className={`form-control ${errors.language ? 'is-invalid' : ''} bg-dark text-light custom-select-dark`}>
                        {langOptions}
                      </select>
                      <div className="invalid-feedback">{errors.language?.message}</div>
                    </Form.Group>
                    <Form.Group>
                      <Form.Label>Source Bibliography</Form.Label>
                      <textarea
                        {...register('bibliography')}
                        className={`form-control ${errors.bibliography ? 'is-invalid' : ''} bg-dark text-light`}
                        rows={5}
                        maxLength={3000}
                        id='biblioinput'
                      />
                      <div className="invalid-feedback">{errors.bibliography?.message}</div>
                    </Form.Group>
                    <Form.Group>
                      <Form.Label>Tags</Form.Label>
                      <input
                        type='text'
                        {...register('tags')}
                        className={`form-control ${errors.tags ? 'is-invalid' : ''} bg-dark text-light`}
                        maxLength={300}
                        placeholder='Topics separated by spaces...'
                        id='tagsinput'
                      />
                      <div className="invalid-feedback">{errors.tags?.message}</div>
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group>
                      <Form.Label>Title</Form.Label>
                      <input
                        type='text'
                        {...register('title')}
                        className={`form-control ${errors.title ? 'is-invalid' : ''} bg-dark text-light`}
                        maxLength={300}
                        id='titleinput'
                      />
                      <div className="invalid-feedback">{errors.title?.message}</div>
                    </Form.Group>
                    <Form.Group>
                      <Form.Label>Description</Form.Label>
                      <textarea
                        {...register('description')}
                        className={`form-control ${errors.description ? 'is-invalid' : ''} bg-dark text-light`}
                        rows={5}
                        maxLength={3000}
                        id='descriptinput'
                      />
                      <div className="invalid-feedback">{errors.description?.message}</div>
                    </Form.Group>
                    <Form.Group>
                      <Form.Label>Visibility</Form.Label>
                      <select {...register('visibility')} className={`form-control ${errors.visibility ? 'is-invalid' : ''} bg-dark text-light`}>
                        <option value="PUBLIC">Public</option>
                        <option value="RESTRICTED">Restricted</option>
                        <option value="PRIVATE">Private</option>
                      </select>
                      <div className="invalid-feedback">{errors.visibility?.message}</div>
                    </Form.Group>
                  </Col>
                </Row>
                <hr/>
                <Row>
                  <Col className='col-3'>
                    <h5>Display Icon</h5>
                  </Col>
                  <Col>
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
                <Row>
                  <Col className='col-3'>
                    <h5>Display Color</h5>
                  </Col>
                  <Col>
                    <Container className='p-1'>
                      <div 
                        className="rounded w-auto " 
                        style={{ 
                          height: '12px',
                          background: `hsl(${hue}, ${sat}%, ${lit}%)`
                        }}
                      />
                    </Container>
                  </Col>
                </Row>
                <Row className='p-2'>
                  <Col>
                    <Form.Group>
                      <Form.Label className='d-block text-center'>
                        Hue: {hue}
                      </Form.Label>
                      <input
                        type="range"
                        className="form-range"
                        id="numberRange"
                        {...register('displayColorHue')}
                        min={0}
                        max={360}
                        step={1}
                        value={hue}
                        onChange={(e) => setHue(Number(e.target.value))}
                      />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group>
                      <Form.Label className='d-block text-center'>
                        Saturation: {sat}
                      </Form.Label>
                      <input
                        type="range"
                        className="form-range"
                        id="numberRange"
                        {...register('displayColorSat')}
                        min={0}
                        max={100}
                        step={1}
                        value={sat}
                        onChange={(e) => setSat(Number(e.target.value))}
                      />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group>
                      <Form.Label className='d-block text-center'>
                        Lightness: {lit}
                      </Form.Label>
                      <input
                        type="range"
                        className="form-range"
                        id="numberRange"
                        {...register('displayColorLit')}
                        min={50}
                        max={100}
                        step={1}
                        value={lit}
                        onChange={(e) => setLit(Number(e.target.value))}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <hr/>
                <Row>
                  <Form.Group>
                    <Form.Label>Filtering Procedure</Form.Label>
                    <select 
                      {...register('filterstyle')} 
                      className={`form-control ${errors.filterstyle ? 'is-invalid' : ''} bg-dark text-light custom-select-dark`}
                      defaultValue='IgnoreFiller'
                      >
                      <option key='None' value='None'>No Filtering (All Words Considered)</option>
                      <option key='IgnoreFiller' value='IgnoreFiller'>Ignore Function Words (Only Content Relevant Words are Focused, Reversible)</option>
                      <option key='RemoveFiller' value='RemoveFiller'>Remove Function Words (Same as Ignore but Permanent)</option>
                    </select>
                    <div className="invalid-feedback">{errors.filterstyle?.message}</div>
                  </Form.Group>
                </Row>
                <input type="hidden" {...register('owner')} value={currentUser} />
                <input type="hidden" {...register('creatorId')} value={parseInt(currentUserId)} />
                <input type="hidden" {...register('displayIcon')} value={selectedIcon} />
                <Form.Group className="form-group">
                  <Row className="pt-3">
                    <Col xs='auto'>
                      <button type="submit"
                      className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                      style={{
                        background: `linear-gradient(180deg, #006aff, #06005d39)`,
                        borderColor: '#00b3ff',
                      }}
                      >
                        Add Territory
                      </button>
                    </Col>
                    <Col>
                      <button
                      type="button"
                      onClick={() => reset()}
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
                      <Link 
                      href="/addByFiles"
                      className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2 float-end"
                      style={{
                        background: `linear-gradient(180deg, #9d00ff, #5d005c39)`,
                        borderColor: '#cc00ff',
                      }}
                      >
                        Add Many Territories
                      </Link>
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

export default AddWordCloudForm;