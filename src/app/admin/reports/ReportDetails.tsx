'use client';

import { useEffect, useState } from 'react';
import { ReportStatus } from '@prisma/client';
import {
  addReportComment,
  updateReportStatus,
} from '@/lib/dbActions';

type ReportDetails = {
  id: number;
  reporter: {
    email: string;
    role: string;
  };
  reportedUser: {
    email: string;
  } | null;
  wordcloud: {
    title: string;
  } | null;
  collection: {
    title: string;
  } | null;
  context: string | null;
  reason: string;
  comment: string | null;
  status: ReportStatus;
  createdAt: Date;
  comments: {
    id: number;
    owner: string;
    comment: string;
    timestamp: Date;
    reportStatus: ReportStatus | null;
  }[];
};

type ReportDetailsModalProps = {
  report: ReportDetails;
  readOnly: boolean;
};

const ReportDetailsModal = ({
  report,
  readOnly,
}: ReportDetailsModalProps) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className="btn btn-sm darkbutton1 text-light"
        onClick={() => setIsOpen(true)}
      >
        View Details
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1050,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`report-modal-title-${report.id}`}
            onClick={(event) => event.stopPropagation()}
            className="text-light rounded shadow-lg"
            style={{
              width: '100%',
              maxWidth: '850px',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: '#252a30',
              border: '1px solid #555',
              padding: '24px',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 id={`report-modal-title-${report.id}`}>
                Report #{report.id}
              </h4>

              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <hr />

            <h5>Report Information</h5>

            <p>
              <strong>Report Type:</strong>{' '}
              {report.reporter.role === 'ADMIN'
                ? 'Admin Report'
                : 'User Report'}
            </p>

            <p>
              <strong>Submitted By:</strong> {report.reporter.email}
            </p>

            <p>
              <strong>Reported User:</strong>{' '}
              {report.reportedUser?.email || 'N/A'}
            </p>

            <p>
              <strong>Word Cloud:</strong>{' '}
              {report.wordcloud?.title || 'N/A'}
            </p>

            <p>
              <strong>Collection:</strong>{' '}
              {report.collection?.title || 'N/A'}
            </p>

            <p>
              <strong>Reason:</strong> {report.reason}
            </p>

            <p>
              <strong>Context:</strong> {report.context || 'N/A'}
            </p>

            <p>
              <strong>Report Comment:</strong>{' '}
              {report.comment || 'No additional comment.'}
            </p>

            <p>
              <strong>Status:</strong> {report.status}
            </p>

            <p>
              <strong>Date Submitted:</strong>{' '}
              {new Date(report.createdAt).toLocaleString()}
            </p>

            <hr />

            <h5>Admin Comments</h5>

            {report.comments.length > 0 ? (
              report.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="border rounded p-3 mb-2 bg-dark text-light"
                >
                  <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                    <strong>{comment.owner}</strong>

                    {comment.reportStatus === ReportStatus.REVIEWED && (
                      <span className="badge bg-info text-dark">
                        Reviewed
                      </span>
                    )}

                    {comment.reportStatus === ReportStatus.RESOLVED && (
                      <span className="badge bg-success">
                        Resolved
                      </span>
                    )}
                  </div>

                  <p className="mb-1 text-light">
                    {comment.comment}
                  </p>

                  <small className="text-white-50">
                    {new Date(comment.timestamp).toLocaleString()}
                  </small>
                </div>
              ))
            ) : (
              <p>No admin comments yet.</p>
            )}

            <hr />

            {!readOnly ? (
              <>
                <h5>Add Admin Comment</h5>

                <form action={addReportComment}>
                  <input
                    type="hidden"
                    name="reportId"
                    value={report.id}
                  />

                  <textarea
                    name="comment"
                    className="form-control mb-2 text-light"
                    style={{
                      backgroundColor: '#3a4149',
                      border: '1px solid #666',
                    }}
                    rows={3}
                    placeholder="Enter an admin comment..."
                    required
                  />

                  <button
                    type="submit"
                    className="btn text-light mb-4"
                    style={{
                      backgroundColor: 'rgba(0, 65, 130, 0.9)',
                      border: '1px solid #0399de',
                    }}
                  >
                    Add Comment
                  </button>
                </form>

                <hr />

                <h5>Update Report Status</h5>

                <form action={updateReportStatus}>
                  <input
                    type="hidden"
                    name="reportId"
                    value={report.id}
                  />

                  <label
                    className="form-label"
                    htmlFor={`status-${report.id}`}
                  >
                    Status
                  </label>

                  <select
                    id={`status-${report.id}`}
                    name="status"
                    className="form-select mb-3 text-light"
                    style={{
                      backgroundColor: '#3a4149',
                      border: '1px solid #666',
                    }}
                    defaultValue={report.status}
                  >
                    <option value={ReportStatus.PENDING}>
                      Pending
                    </option>
                    <option value={ReportStatus.REVIEWED}>
                      Reviewed
                    </option>
                    <option value={ReportStatus.RESOLVED}>
                      Resolved
                    </option>
                  </select>

                  <label
                    className="form-label"
                    htmlFor={`status-comment-${report.id}`}
                  >
                    Optional Admin Comment
                  </label>

                  <textarea
                    id={`status-comment-${report.id}`}
                    name="comment"
                    className="form-control mb-3 text-light"
                    style={{
                      backgroundColor: '#3a4149',
                      border: '1px solid #666',
                    }}
                    rows={3}
                    placeholder="Add a comment when updating the status..."
                  />

                  <button
                    type="submit"
                    className="btn text-light"
                    style={{
                      backgroundColor: 'rgba(0, 100, 40, 0.9)',
                      border: '1px solid #00cc66',
                    }}
                  >
                    Update Status
                  </button>
                </form>
              </>
            ) : (
              <p className="text-success">
                This report has been resolved and is read-only.
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
};

export default ReportDetailsModal;
