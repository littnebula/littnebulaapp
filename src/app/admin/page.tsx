import { Col, Container, Row, Button } from 'react-bootstrap';
import Link from 'next/link';

import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import AdminUserManagement from './AdminUserManagement';

const AdminPage = async () => {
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

  const users = await prisma.user.findMany({
    orderBy: { id: 'asc' },
    select: {
      id: true,
      email: true,
      role: true,
      privilege: true,
      banReason: true,
    },
  });

  return (
    <main>
      <Container fluid className="py-3">
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h1>User Management</h1>

              <Link href="/admin/reports">
                <Button variant="outline-primary">
                  View All Reports
                </Button>
              </Link>
            </div>

            <AdminUserManagement users={users} />
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminPage;
