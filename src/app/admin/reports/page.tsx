import { Col, Container, Row, Button } from 'react-bootstrap';
import Link from 'next/link';

import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import { addReportComment } from '@/lib/dbActions';

const AdminReportsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) => {
  const session = await auth();

  adminProtectedPage(
    session as {
      user: {
        email: string;
        id: string;
        name: string;
        role?: string;
        privilege?: string;
      };
    } | null,
  );

  const params = await searchParams;
  const parsedUserId = Number(params.userId);

  const userId =
    params.userId &&
    Number.isInteger(parsedUserId) &&
    parsedUserId > 0
      ? parsedUserId
      : undefined;

  const reports = await prisma.report.findMany({
    where: userId ? { userId } : undefined,
    include: {
      reporter: {
        select: { email: true },
      },
      reportedUser: {
        select: { email: true },
      },
      wordcloud: {
        select: { title: true },
      },
      comments: {
        orderBy: { timestamp: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const selectedUser = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      })
    : null;

  return (
    <main>
      <Container fluid className="p-3">
        <Row>
          <Col>
            <div
              id="darkcard1"
              className="p-3 rounded text-light"
            >
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <h1>
                  {selectedUser
                    ? `Reports for ${selectedUser.email}`
                    : 'Reports and Moderation History'}
                </h1>

                <Link href="/admin">
                  <Button variant="secondary">
                    Back to User Management
                  </Button>
                </Link>
              </div>

              {userId && (
                <p>
                  Showing reports associated with this user.{' '}
                  <Link href="/admin/reports">
                    View all reports
                  </Link>
                </p>
              )}

              {reports.length === 0 ? (
                <p>No reports have been submitted for this user.</p>
              ) : (
                reports.map((report) => (
                  <details
                    key={report.id}
                    className="card mb-3 text-light"
                    style={{
                      backgroundColor: '#212529',
                      border: '1px solid #495057',
                    }}
                  >
                    <summary
                      className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2"
                      style={{
                        cursor: 'pointer',
                        backgroundColor: '#343a40',
                      }}
                    >
                      <div>
                        <strong>Report #{report.id}</strong>
                        <div className="small mt-1">
                          {report.reportedUser?.email ??
                            'User no longer exists'}
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-3">
                        <span className="badge bg-secondary">
                          {report.status}
                        </span>
                        <small>
                          {report.createdAt.toLocaleDateString()}
                        </small>
                      </div>
                    </summary>

                    <div className="card-body">
                      <p>
                        <strong>Reported User:</strong>{' '}
                        {report.reportedUser?.email ??
                          'User no longer exists'}
                      </p>

                      <p>
                        <strong>Submitted By:</strong>{' '}
                        {report.reporter.email}
                      </p>

                      {report.wordcloud && (
                        <p>
                          <strong>Word Cloud:</strong>{' '}
                          {report.wordcloud.title}
                        </p>
                      )}

                      <p>
                        <strong>Context:</strong> {report.context}
                      </p>

                      <p>
                        <strong>Reason:</strong> {report.reason}
                      </p>

                      <p>
                        <strong>Status:</strong> {report.status}
                      </p>

                      <p>
                        <strong>Date:</strong>{' '}
                        {report.createdAt.toLocaleString()}
                      </p>

                      <hr className="border-secondary" />

                      <h5>Admin Comments</h5>

                      {report.comments.length === 0 ? (
                        <p>No admin comments yet.</p>
                      ) : (
                        report.comments.map((comment) => (
                          <div
                            key={comment.id}
                            className="p-3 mb-2 rounded"
                            style={{
                              backgroundColor: '#343a40',
                            }}
                          >
                            <strong>{comment.owner}</strong>

                            <p className="mb-1">
                              {comment.comment}
                            </p>

                            <small className="text-secondary">
                              {comment.timestamp.toLocaleString()}
                            </small>
                          </div>
                        ))
                      )}

                      <form
                        action={addReportComment}
                        className="mt-3"
                      >
                        <input
                          type="hidden"
                          name="reportId"
                          value={report.id}
                        />

                        <div className="mb-2">
                          <label className="form-label">
                            Add Admin Comment
                          </label>

                          <textarea
                            name="comment"
                            rows={2}
                            placeholder="Enter an admin-only comment..."
                            required
                            className="form-control bg-dark text-light border-secondary"
                          />
                        </div>

                        <Button
                          type="submit"
                          className="darkbutton1 text-light"
                        >
                          Add Comment
                        </Button>
                      </form>
                    </div>
                  </details>
                ))
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminReportsPage;
