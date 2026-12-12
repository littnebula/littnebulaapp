'use client';
import { onIgnoreValue, onIgnoreText, reEnableText, reEnableValue, filterFillerWords, mergeSimilarsintoWord } from "@/lib/dbActions";
import { MergingWordSchema, OperatingOnWordsbyFilter, OperatingOnWordsbyText, OperatingOnWordsbyValue } from "@/lib/validationSchemas";
import { yupResolver } from "@hookform/resolvers/yup";
import { Word, WordCloud } from "@prisma/client";
import { Card, Col, Container, Form, Row } from "react-bootstrap";
import { useForm } from 'react-hook-form';
import WordAnnotationForm from "./WordAnnotationForm";

// negates all words found in words for the current 
const IgnoreOperationbyText = ({ wordcloudId }: { wordcloudId: number }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(OperatingOnWordsbyText),
  });
  return (
    <Form onSubmit={handleSubmit(onIgnoreText)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <Form.Group>
        <Form.Label>Words to be Ignored</Form.Label>
        <input
        type="text"
        {...register('words')}
        required
        className={`form-control ${errors.words ? 'is-invalid' : ''} bg-dark text-light`}
        placeholder="words separated by spaces..."
        />
        <div className="invalid-feedback">{errors.words?.message}</div>
      </Form.Group>
      <Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #e7b100, #6f00169e)`,
              borderColor: '#d2cb00',
            }}
          >
            Ignore
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}
  

// negates all words with a value equal to or less than value
const IgnoreOperationbyValue = ({ wordcloudId }: { wordcloudId: number }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(OperatingOnWordsbyValue),
  });
  return (
    <Form onSubmit={handleSubmit(onIgnoreValue)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <Form.Group>
        <Form.Label>Ignore Words below Value</Form.Label>
        <input
        type="number"
        {...register('threshold')}
        required
        className={`form-control ${errors.threshold ? 'is-invalid' : ''} bg-dark text-light`}
        min={1}
        />
        <div className="invalid-feedback">{errors.threshold?.message}</div>
      </Form.Group><Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #e7b100, #6f00169e)`,
              borderColor: '#d2cb00',
            }}
          >
            Ignore
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}

// negates all negated words found in words for the current 
const EnableOperationbyText = ({ wordcloudId }: { wordcloudId: number }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(OperatingOnWordsbyText),
  });
  return (
    <Form onSubmit={handleSubmit(reEnableText)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <Form.Group>
        <Form.Label>Words to be Enabled</Form.Label>
        <input
        type="text"
        {...register('words')}
        required
        className={`form-control ${errors.words ? 'is-invalid' : ''} bg-dark text-light`}
        placeholder="words separated by spaces..."
        />
        <div className="invalid-feedback">{errors.words?.message}</div>
      </Form.Group>
      <Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #00e774, #0044586d)`,
              borderColor: '#00e774',
            }}
          >
            Enable
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}

// negates all negated words with a value equal to or less than value
const EnableOperationbyValue = ({ wordcloudId }: { wordcloudId: number }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(OperatingOnWordsbyValue),
  });
  return (
    <Form onSubmit={handleSubmit(reEnableValue)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <Form.Group>
        <Form.Label>Enable Words below Value</Form.Label>
        <input
        type="number"
        {...register('threshold')}
        required
        className={`form-control ${errors.threshold ? 'is-invalid' : ''} bg-dark text-light`}
        max={0}
        />
        <div className="invalid-feedback">{errors.threshold?.message}</div>
      </Form.Group><Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #00e774, #0044586d)`,
              borderColor: '#00e774',
            }}
          >
            Enable
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}

// merges chosen duplicate words into a single word
const MergeOperationbyText = ({ wordcloudId }: { wordcloudId: number }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(MergingWordSchema),
  });
  return (
    <Form onSubmit={handleSubmit(mergeSimilarsintoWord)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <Form.Group>
        <Form.Label>Root Word</Form.Label>
        <input
        type="text"
        {...register('mergeWord')}
        required
        className={`form-control ${errors.mergeWord ? 'is-invalid' : ''} bg-dark text-light`}
        max={0}
        />
        <div className="invalid-feedback">{errors.mergeWord?.message}</div>
      </Form.Group>
      <Form.Group>
        <Form.Label>Similar Words</Form.Label>
        <input
        type="text"
        {...register('similarWords')}
        required
        placeholder="Similar Words separated by spaces"
        className={`form-control ${errors.similarWords ? 'is-invalid' : ''} bg-dark text-light`}
        max={0}
        />
        <div className="invalid-feedback">{errors.similarWords?.message}</div>
      </Form.Group>
      <Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #2fff00, #767e0275)`,
              borderColor: '#2fff00',
            }}
          >
            Merge
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}



// removes all words with a value equal or less than
const FilterWordsinCloud = ({ wordcloudId, language }: { wordcloudId: number, language: string }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(OperatingOnWordsbyFilter),
  });
  return (
    <Form onSubmit={handleSubmit(filterFillerWords)}>
      <input type="hidden" {...register('wcid')} value={wordcloudId} />
      <input type="hidden" {...register('language')} value={language} />
      <Form.Group>
        <Form.Label>Filtering Operation</Form.Label>
        <select {...register('filterstyle')} className={`form-control ${errors.filterstyle ? 'is-invalid' : ''} bg-dark text-light custom-select-dark`}>
          <option key='IgnoreFiller' value='IgnoreFiller'>Ignore Function Words (Only Content Relevant Words are Focused, Reversible)</option>
          <option key='RemoveFiller' value='RemoveFiller'>Remove Function Words (Same as Ignore but Permanent)</option>
        </select>
        <div className="invalid-feedback">{errors.filterstyle?.message}</div>
      </Form.Group>
      <Form.Group className="form-group">
        <Col>
          <button type="submit"
            className="btn btn-gradient-grn px-4"
            style={{
              background: `linear-gradient(0deg, #e7b100, #6f00169e)`,
              borderColor: '#d2cb00',
            }}
          >
            Filter
          </button>
        </Col>
      </Form.Group>
    </Form>
  )
}

const OperateWordCloudForm = ({ wc, cloudwords }: { wc: WordCloud, cloudwords: Word[] }) => {
  return (
    <Container className="py-3">
      <Row className="justify-content-center">
        <Col>
          <Card className="darkcard1">
            <Card.Header className="text-center">
              <h2>Word Operations</h2>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col>
                  <IgnoreOperationbyText wordcloudId={wc.id} />
                </Col>
                <Col className="col-sm-4">
                  <IgnoreOperationbyValue wordcloudId={wc.id} />
                </Col>
              </Row>
              <Row>
                <Col>
                  <EnableOperationbyText wordcloudId={wc.id} />
                </Col>
                <Col className="col-sm-4">
                  <EnableOperationbyValue wordcloudId={wc.id} />
                </Col>
              </Row>
              {/* <Row>
                <Col>
                  <DeleteOperationbyText wordcloudId={wc.id} />
                </Col>
                <Col className="col-sm-4">
                  <DeleteOperationbyValue wordcloudId={wc.id} />
                </Col>
              </Row> */}
              <hr/>
              <Row className="px-5">
                {/* <h3>Annotating Word Links</h3> */}
                <table style={{ textAlign: 'center', width: '100%' }}>
                  <thead>
                    <tr>
                      <th></th>
                      <th><h4>Annotated Search Query</h4></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cloudwords.map((word) => (
                      <tr key={word.text}>
                        <td style={{ textAlign: 'end', paddingRight: '10px', width: '1%', whiteSpace: 'nowrap' }}>
                          {word.text}
                        </td>
                        <td>
                          <WordAnnotationForm 
                          wordId={word.id}
                          currentAnnot={word.annotation}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  
                </table>
              </Row>
              <hr/>
              <Row>
                <FilterWordsinCloud wordcloudId={wc.id} language={wc.language} />
              </Row>
              <hr/>
              <Row>
                <MergeOperationbyText wordcloudId={wc.id} />
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default OperateWordCloudForm;
