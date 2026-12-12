import { Col, Container, Row } from 'react-bootstrap';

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
            <h1 className="mb-3">User Management</h1>

            <AdminUserManagement users={users} />
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminPage;
