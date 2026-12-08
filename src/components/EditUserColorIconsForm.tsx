'use client';

import { Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import swal from 'sweetalert';
import { yupResolver } from '@hookform/resolvers/yup';
import { User } from '@prisma/client';
import { EditUserDisplaySchema } from '@/lib/validationSchemas';
import { changeUserColorIcon } from '@/lib/dbActions';

import IconSelect from './IconSelectForm';
import { useState } from 'react';

const onSubmit = async (data: { 
  id: number;
  hue: number;
  sat: number;
  lit: number;
  icon: string;
  }) => {
  console.log(`onSubmit data: ${JSON.stringify(data, null, 2)}`);
  await changeUserColorIcon(data);
  swal('Success', 'Your item has been updated', 'success', {
    timer: 2000,
  });
};

const EditUserColorIconForm = ({ userData }: { userData: User }) => {
  const [hue, setHue] = useState(userData.displayColorHue);
  const [sat, setSat] = useState(userData.displayColorSat);
  const [lit, setLit] = useState(userData.displayColorLit);
  const [selectedIcon, setSelectedIcon] = useState(userData.displayIcon);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(EditUserDisplaySchema),
    defaultValues: {
      icon: userData.displayIcon,
      hue: userData.displayColorHue,
      sat: userData.displayColorSat,
      lit: userData.displayColorLit
    }
  });
  
  return (
    <Container className="py-3">
      <Row className="justify-content-center">
        <Col>
          <Card className='darkcard1'>
            <Card.Header className="text-center">
              <h2>Customize Your Profile Color and Icon</h2>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <input type="hidden" {...register('id')} value={userData.id} />
                <hr/>
                <Row>
                  <Col className='col-3'>
                    <h5>Display Icon</h5>
                  </Col>
                  <Col>
                    <IconSelect
                      name="Icon"
                      value={selectedIcon}
                      onChange={(icon) => {
                        setSelectedIcon(icon)
                        setValue('icon', icon, { shouldValidate: true, shouldDirty: true });
                      }}
                      columns={9}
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
                          background: `hsla(${hue}, ${sat}%, ${lit}%)`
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
                        defaultValue={userData.displayColorHue}
                        {...register('hue')}
                        min={0}
                        max={360}
                        step={1}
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
                        defaultValue={userData.displayColorSat}
                        {...register('sat')}
                        min={0}
                        max={100}
                        step={1}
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
                        defaultValue={userData.displayColorLit}
                        {...register('lit')}
                        min={50}
                        max={100}
                        step={1}
                        onChange={(e) => setLit(Number(e.target.value))}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="form-group">
                  <Row className="pt-3">
                    <Col>
                      <button type="submit" className="btn btn-primary">
                        Save Changes
                      </button>
                    </Col>
                    <Col>
                      <button
                        type="button"
                        onClick={() => reset()}
                        className="btn btn-warning float-right"
                      >
                        Revert Changes
                      </button>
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

export default EditUserColorIconForm;
