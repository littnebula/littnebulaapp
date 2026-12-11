import { Col, Container, Row, Button, Table } from 'react-bootstrap';
import Link from 'next/link';

import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import { addReportComment } from '@/lib/dbActions';

const REPORTS_PER_PAGE = 10;

const AdminReportsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string; page?: string }>;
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
  const parsedPage = Number(params.page);

  const userId =
    params.userId &&
    Number.isInteger(parsedUserId) &&
    parsedUserId > 0
      ? parsedUserId
      : undefined;

  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  const where = userId ? { userId } : undefined;

  const totalReports = await prisma.report.count({
    where,
  });

  const totalPages = Math.max(
    1,
    Math.ceil(totalReports / REPORTS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const reports = await prisma.report.findMany({
    where,
    include: {
      reporter: {
        select: {
          email: true,
          role: true,
        },
      },
      reportedUser: {
        select: { email: true },
      },
      wordcloud: {
        select: { title: true },
      },
      collection: {
        select: { title: true },
      },
      comments: {
        orderBy: { timestamp: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
    skip: (safePage - 1) * REPORTS_PER_PAGE,
    take: REPORTS_PER_PAGE,
  });

  const selectedUser = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      })
    : null;

  const getPageUrl = (page: number) => {
    const query = new URLSearchParams();

    if (userId) {
      query.set('userId', String(userId));
    }

    query.set('page', String(page));

    return `/admin/reports?${query.toString()}`;
  };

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
                  <Link href="/admin/reports" className="text-info">
                    View all reports
                  </Link>
                </p>
              )}

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <p className="mb-0">
                  Showing {totalReports === 0 ? 0 : (safePage - 1) * REPORTS_PER_PAGE + 1}-
                  {Math.min(safePage * REPORTS_PER_PAGE, totalReports)} of {totalReports} reports
                </p>

                <div className="d-flex gap-2 flex-wrap">
                  <span
                    className="badge"
                    style={{
                      backgroundColor: '#164a7b',
                      color: 'white',
                    }}
                  >
                    User Report
                  </span>

                  <span className="badge bg-danger">
                    Admin Report
                  </span>
                </div>
              </div>

              {reports.length === 0 ? (
                <p>No reports have been submitted.</p>
              ) : (
                <Table
                  striped
                  bordered
                  hover
                  responsive
                  className="table-dark align-middle"
                >
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Report Type</th>
                      <th>Reported Item / User</th>
                      <th>Submitted By</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td>{report.id}</td>

                        <td>
                          {report.reporter.role === 'ADMIN' ? (
                            <span className="badge bg-danger">
                              Admin Report
                            </span>
                          ) : (
                            <span
                              className="badge"
                              style={{
                                backgroundColor: '#164a7b',
                                color: 'white',
                              }}
                            >
                              User Report
                            </span>
                          )}
                        </td>

                        <td>
                          {report.wordcloud && (
                            <div>
                              Territory: {report.wordcloud.title}
                            </div>
                          )}

                          {report.collection && (
                            <div>
                              Cluster: {report.collection.title}
                            </div>
                          )}

                          {report.reportedUser && (
                            <div>
                              User: {report.reportedUser.email}
                            </div>
                          )}

                          {!report.wordcloud &&
                            !report.collection &&
                            !report.reportedUser && (
                              <span className="text-secondary">
                                Content or deleted user
                              </span>
                            )}
                        </td>

                        <td>{report.reporter.email}</td>

                        <td>{report.reason}</td>

                        <td>
                          <span className="badge bg-secondary">
                            {report.status}
                          </span>
                        </td>

                        <td>
                          {report.createdAt.toLocaleDateString()}
                        </td>

                        <td>
                          <details>
                            <summary style={{ cursor: 'pointer' }}>
                              View Details
                            </summary>

                            <div
                              className="p-3 mt-2 rounded"
                              style={{
                                backgroundColor: '#343a40',
                                minWidth: '280px',
                              }}
                            >
                              <p>
                                <strong>Report Type:</strong>{' '}
                                {report.reporter.role === 'ADMIN'
                                  ? 'Admin Report'
                                  : 'User Report'}
                              </p>

                              <p>
                                <strong>Submitted By:</strong>{' '}
                                {report.reporter.email}
                              </p>

                              <p>
                                <strong>Reported User:</strong>{' '}
                                {report.reportedUser?.email ??
                                  (report.wordcloud || report.collection
                                    ? 'Not an account report'
                                    : 'User no longer exists')}
                              </p>

                              {report.wordcloud && (
                                <p>
                                  <strong>Territory:</strong>{' '}
                                  {report.wordcloud.title}
                                </p>
                              )}

                              {report.collection && (
                                <p>
                                  <strong>Cluster:</strong>{' '}
                                  {report.collection.title}
                                </p>
                              )}

                              <p>
                                <strong>Context:</strong> {report.context}
                              </p>

                              <p>
                                <strong>Reason:</strong> {report.reason}
                              </p>

                              {report.comment && (
                                <div className="p-3 mb-3 rounded bg-dark">
                                  <strong>Reporter Comment:</strong>
                                  <p className="mb-0 mt-2">
                                    {report.comment}
                                  </p>
                                </div>
                              )}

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
                                    className="p-3 mb-2 rounded bg-dark"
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}

              {totalReports > 0 && (
                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                  <Link
                    href={getPageUrl(1)}
                    className={`btn darkbutton1 text-light ${
                      safePage === 1 ? 'disabled' : ''
                    }`}
                    aria-disabled={safePage === 1}
                  >
                    {'<<'}
                  </Link>

                  <Link
                    href={getPageUrl(Math.max(1, safePage - 1))}
                    className={`btn darkbutton1 text-light ${
                      safePage === 1 ? 'disabled' : ''
                    }`}
                    aria-disabled={safePage === 1}
                  >
                    Previous
                  </Link>

                  <span>
                    Page {safePage} of {totalPages}
                  </span>

                  <Link
                    href={getPageUrl(Math.min(totalPages, safePage + 1))}
                    className={`btn darkbutton1 text-light ${
                      safePage === totalPages ? 'disabled' : ''
                    }`}
                    aria-disabled={safePage === totalPages}
                  >
                    Next
                  </Link>

                  <Link
                    href={getPageUrl(totalPages)}
                    className={`btn darkbutton1 text-light ${
                      safePage === totalPages ? 'disabled' : ''
                    }`}
                    aria-disabled={safePage === totalPages}
                  >
                    {'>>'}
                  </Link>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminReportsPage;
