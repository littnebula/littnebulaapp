import { Col, Container, Row, Table } from 'react-bootstrap';
import Link from 'next/link';

import { Prisma, ReportStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import ReportDetailsModal from './ReportDetails';

const REPORTS_PER_PAGE = 10;

const AdminReportsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    userId?: string;
    page?: string;
    pastPage?: string;
  }>;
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
  const parsedPastPage = Number(params.pastPage);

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

  const currentPastPage =
    Number.isInteger(parsedPastPage) && parsedPastPage > 0
      ? parsedPastPage
      : 1;

  const activeWhere = {
    ...(userId ? { userId } : {}),
    status: {
      in: [ReportStatus.PENDING, ReportStatus.REVIEWED],
    },
  };

  const pastWhere = {
    ...(userId ? { userId } : {}),
    status: ReportStatus.RESOLVED,
  };

  const totalActiveReports = await prisma.report.count({
    where: activeWhere,
  });

  const totalPastReports = await prisma.report.count({
    where: pastWhere,
  });

  const totalActivePages = Math.max(
    1,
    Math.ceil(totalActiveReports / REPORTS_PER_PAGE),
  );

  const totalPastPages = Math.max(
    1,
    Math.ceil(totalPastReports / REPORTS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalActivePages);
  const safePastPage = Math.min(currentPastPage, totalPastPages);

  const reportInclude = {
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
  } satisfies Prisma.ReportInclude;

  const activeReports = await prisma.report.findMany({
    where: activeWhere,
    include: reportInclude,
    orderBy: { createdAt: 'desc' },
    skip: (safePage - 1) * REPORTS_PER_PAGE,
    take: REPORTS_PER_PAGE,
  });

  const pastReports = await prisma.report.findMany({
    where: pastWhere,
    include: reportInclude,
    orderBy: { createdAt: 'desc' },
    skip: (safePastPage - 1) * REPORTS_PER_PAGE,
    take: REPORTS_PER_PAGE,
  });

  const selectedUser = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      })
    : null;

  const getPageUrl = (page: number, past = false) => {
    const query = new URLSearchParams();

    if (userId) {
      query.set('userId', String(userId));
    }

    if (past) {
      query.set('pastPage', String(page));
    } else {
      query.set('page', String(page));
    }

    return `/admin/reports?${query.toString()}`;
  };

  const renderReportTable = (
    reports: typeof activeReports,
    readOnly: boolean,
  ) => (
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
              <span
                className={`badge ${
                  report.status === ReportStatus.PENDING
                    ? 'bg-warning text-dark'
                    : report.status === ReportStatus.REVIEWED
                      ? 'bg-info text-dark'
                      : 'bg-success'
                }`}
              >
                {report.status}
              </span>
            </td>

            <td>
              {report.createdAt.toLocaleDateString()}
            </td>

            <td>
              <ReportDetailsModal
                report={report}
                readOnly={readOnly}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );

  const renderPagination = (
    page: number,
    totalPages: number,
    past = false,
  ) => (
    <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
      <Link
        href={getPageUrl(1, past)}
        className={`btn darkbutton1 text-light ${
          page === 1 ? 'disabled' : ''
        }`}
        aria-disabled={page === 1}
      >
        {'<<'}
      </Link>

      <Link
        href={getPageUrl(Math.max(1, page - 1), past)}
        className={`btn darkbutton1 text-light ${
          page === 1 ? 'disabled' : ''
        }`}
        aria-disabled={page === 1}
      >
        Previous
      </Link>

      <span>
        Page {page} of {totalPages}
      </span>

      <Link
        href={getPageUrl(Math.min(totalPages, page + 1), past)}
        className={`btn darkbutton1 text-light ${
          page === totalPages ? 'disabled' : ''
        }`}
        aria-disabled={page === totalPages}
      >
        Next
      </Link>

      <Link
        href={getPageUrl(totalPages, past)}
        className={`btn darkbutton1 text-light ${
          page === totalPages ? 'disabled' : ''
        }`}
        aria-disabled={page === totalPages}
      >
        {'>>'}
      </Link>
    </div>
  );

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

                <Link
                href="/admin"
                className="btn text-light"
                style={{
                    backgroundColor: 'rgba(0, 65, 130, 0.9)',
                    border: '1px solid #0399de',
                }}
                >
                Back to User Management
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
                <h3 className="mb-0">Active Reports</h3>

                <p className="mb-0">
                  Showing{' '}
                  {totalActiveReports === 0
                    ? 0
                    : (safePage - 1) * REPORTS_PER_PAGE + 1}
                  -
                  {Math.min(
                    safePage * REPORTS_PER_PAGE,
                    totalActiveReports,
                  )}{' '}
                  of {totalActiveReports} active reports
                </p>
              </div>

              {activeReports.length === 0 ? (
                <p>No active reports.</p>
              ) : (
                renderReportTable(activeReports, false)
              )}

              {totalActiveReports > 0 &&
                renderPagination(safePage, totalActivePages)}

              <hr className="border-secondary my-4" />

              <details>
                <summary
                  className="d-flex align-items-center justify-content-between"
                  style={{
                    cursor: 'pointer',
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                  }}
                >
                  <span>
                    Resolved Reports ({totalPastReports})
                  </span>

                  <span className="text-secondary">
                    Expand / Collapse
                  </span>
                </summary>

                <div className="mt-3">
                  <p>
                    These reports have been resolved. You can expand
                    their details to review the original report and
                    admin comments.
                  </p>

                  {pastReports.length === 0 ? (
                    <p>No resolved reports.</p>
                  ) : (
                    renderReportTable(pastReports, true)
                  )}

                  {totalPastReports > 0 &&
                    renderPagination(
                      safePastPage,
                      totalPastPages,
                      true,
                    )}
                </div>
              </details>
            </div>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminReportsPage;
