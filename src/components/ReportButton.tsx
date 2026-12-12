'use client';

import { useState, type FormEvent } from 'react';
import { Modal, Form, Alert } from 'react-bootstrap';
import { submitContentReport } from '@/lib/dbActions';

type ReportButtonProps = {
  wordcloudId?: number;
  collectionId?: number;
  ownerId: number;
  currentUserId: number | null;
};

const ReportButton = ({
  wordcloudId,
  collectionId,
  ownerId,
  currentUserId,
}: ReportButtonProps) => {
  const [show, setShow] = useState(false);
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isCollection = collectionId !== undefined;
  const contentId = isCollection ? collectionId : wordcloudId;
  const contentType = isCollection ? 'Collection' : 'Territory';

  if (
    contentId === undefined ||
    (wordcloudId !== undefined && collectionId !== undefined) ||
    ownerId === currentUserId
  ) {
    return null;
  }

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
    setReason('');
    setComment('');
    setMessage('');
    setError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitting(true);
    setError('');
    setMessage('');

    const formData = new FormData();

    if (wordcloudId !== undefined) {
      formData.set('wordcloudId', String(wordcloudId));
    }

    if (collectionId !== undefined) {
      formData.set('collectionId', String(collectionId));
    }

    formData.set('reason', reason);
    formData.set('comment', comment);

    try {
      const result = await submitContentReport(formData);

      if (result.success) {
        setMessage(result.message);
        setReason('');
        setComment('');
      } else {
        setError(result.message);
      }
    } catch {
      setError('Something went wrong while submitting your report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-outline-danger btn-sm position-relative z-2"
        onClick={() => setShow(true)}
      >
        Report
      </button>

      <Modal
        show={show}
        onHide={handleClose}
        centered
        data-bs-theme="dark"
        contentClassName="text-light border border-secondary rounded-3 shadow-lg"
        style={{
          backgroundColor: 'rgba(33, 37, 41, 0.1)',
        }}
      >
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary">
            <Modal.Title>Report {contentType}</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {message ? (
              <Alert variant="success">{message}</Alert>
            ) : (
              <>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form.Group className="mb-3">
                  <Form.Label>Reason for reporting</Form.Label>
                  <Form.Select
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    required
                    className="bg-dark text-light border-secondary"
                  >
                    <option value="">Select a reason</option>
                    <option value="Inappropriate content">
                      Inappropriate content
                    </option>
                    <option value="Harassment or hateful content">
                      Harassment or hateful content
                    </option>
                    <option value="Spam or misleading content">
                      Spam or misleading content
                    </option>
                    <option value="Copyright violation">
                      Copyright violation
                    </option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Label>Additional details</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder={`Explain what is wrong with this ${contentType}...`}
                    maxLength={2000}
                    required
                    className="bg-dark text-light border-secondary"
                  />
                  <Form.Text className="text-secondary">
                    {comment.length}/2000 characters
                  </Form.Text>
                </Form.Group>
              </>
            )}
          </Modal.Body>

          <Modal.Footer className="border-secondary">
            {message ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
              >
                Close
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={handleClose}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                type="submit"
                className="btn text-light"
                style={{
                    backgroundColor: 'rgba(130, 0, 0, 0.9)',
                    border: '1px solid #ff3333',
                }}
                disabled={submitting || !reason || !comment.trim()}
                >
                {submitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </>
            )}
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default ReportButton;
