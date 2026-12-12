'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, Col, Container, Row, Table } from 'react-bootstrap';
import { updateUserPrivilege } from '@/lib/dbActions';

type Privilege = 'FULL' | 'VIEWONLY' | 'BANNED';

type AdminUser = {
  id: number;
  email: string;
  role: string;
  privilege: Privilege;
  banReason: string | null;
};

const privilegeOptions: { value: Privilege; label: string }[] = [
  { value: 'FULL', label: 'Full Access' },
  { value: 'VIEWONLY', label: 'View Only' },
  { value: 'BANNED', label: 'Banned' },
];

const UserPrivilegeControl = ({ user }: { user: AdminUser }) => {
  const [currentPrivilege, setCurrentPrivilege] = useState<Privilege>(user.privilege);
  const [selectedPrivilege, setSelectedPrivilege] = useState<Privilege>(user.privilege);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (formData: FormData) => {
    setError('');

    const result = await updateUserPrivilege(formData);

    if (result) {
      setCurrentPrivilege(result as Privilege);
      setSelectedPrivilege(result as Privilege);
      setReason('');
    } else {
      setError('Unable to update this user. Please try again.');
    }
  };

  if (user.role === 'ADMIN') {
    return <span>Admin account</span>;
  }

  return (
    <div>
      <form action={handleSubmit}>
        <input type="hidden" name="userId" value={user.id} />

        <select
          name="privilege"
          className="form-select bg-dark text-white border-secondary mb-2"
          value={selectedPrivilege}
          onChange={(e) => setSelectedPrivilege(e.target.value as Privilege)}
        >
          {privilegeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {selectedPrivilege !== currentPrivilege && (
          <div>
            <textarea
              name="reason"
              className="form-control bg-dark text-white border-secondary mb-2"
              placeholder="Reason for changing this user's access..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required={selectedPrivilege !== 'FULL'}
            />

            <button
            type="submit"
            className="btn text-light me-2"
            style={{
                backgroundColor: 'rgba(0, 100, 40, 0.9)',
                border: '1px solid #00cc66',
            }}
            >
            Confirm
            </button>

            <button
            type="button"
            className="btn text-light"
            style={{
                backgroundColor: 'rgba(130, 0, 0, 0.9)',
                border: '1px solid #ff3333',
            }}
            onClick={() => {
                setSelectedPrivilege(currentPrivilege);
                setReason('');
                setError('');
            }}
            >
            Cancel
            </button>
          </div>
        )}
      </form>

      {error && <p className="text-danger mt-2 mb-0">{error}</p>}
    </div>
  );
};

const AdminUserManagement = ({ users }: { users: AdminUser[] }) => {
  const [perPageLimit, setPerPageLimit] = useState<number>(10);
  const [startIndex, setStartIndex] = useState<number>(0);

  const incrementPage = (increment: boolean) => {
    if (increment) {
      if (startIndex + perPageLimit < users.length) {
        setStartIndex(startIndex + perPageLimit);
      }
    } else {
      setStartIndex(Math.max(0, startIndex - perPageLimit));
    }
  };

  const reachPageEnds = (start: boolean) => {
    if (start) {
      setStartIndex(0);
    } else {
      setStartIndex(
        Math.max(0, Math.floor((users.length - 1) / perPageLimit) * perPageLimit)
      );
    }
  };

  const updatePerPageLimit = (value: string) => {
    const newLimit = Number(value);
    setPerPageLimit(newLimit);
    setStartIndex(0);
  };

  const traversalCtrls = (
    <Row className="align-items-center">
      <Col xs="auto">
        <button
          type="button"
          onClick={() => reachPageEnds(true)}
          disabled={startIndex === 0}
          className="btn darkbutton1 text-light"
        >
          {'<<'}
        </button>
      </Col>

      <Col xs="auto">
        <button
          type="button"
          onClick={() => incrementPage(false)}
          disabled={startIndex === 0}
          className="btn darkbutton1 text-light"
        >
          {'<'}
        </button>
      </Col>

      <Col className="d-flex justify-content-center">
        <select
          value={perPageLimit}
          onChange={(e) => updatePerPageLimit(e.target.value)}
          className="form-select bg-dark text-white border-secondary w-auto custom-select-dark"
          aria-label="Users per page"
        >
          <option value="10">10 per page</option>
          <option value="25">25 per page</option>
          <option value="50">50 per page</option>
          <option value="100">100 per page</option>
        </select>
      </Col>

      <Col xs="auto">
        <button
          type="button"
          onClick={() => incrementPage(true)}
          disabled={startIndex + perPageLimit >= users.length}
          className="btn darkbutton1 text-light"
        >
          {'>'}
        </button>
      </Col>

      <Col xs="auto">
        <button
          type="button"
          onClick={() => reachPageEnds(false)}
          disabled={startIndex + perPageLimit >= users.length}
          className="btn darkbutton1 text-light"
        >
          {'>>'}
        </button>
      </Col>
    </Row>
  );

  const slicedUsers = users.slice(startIndex, startIndex + perPageLimit);

  return (
    <Container className="p-3">
    <Card id="darkcard1" className="p-3">
    <Row className="mb-3">
        <Col>
        <Link
            href="/admin/reports"
            className="btn text-light"
            style={{
            backgroundColor: 'rgba(112, 37, 156, 0.76)',
            border: '1px solid #c300ff',
            }}
        >
            View All Reports
        </Link>
        </Col>
    </Row>

    {traversalCtrls}

        <Row className="py-2">
          <Col>
            <p className="text-light mb-0">
              Showing {users.length === 0 ? 0 : startIndex + 1}-
              {Math.min(startIndex + perPageLimit, users.length)} of {users.length} users
            </p>
          </Col>
        </Row>

        <Table striped bordered hover responsive className="table-dark">
          <thead>
            <tr>
              <th style={{ width: '1%' }}>#</th>
              <th>User</th>
              <th>Role</th>
              <th>Territories & Clusters</th>
              <th>Manage Access</th>
            </tr>
          </thead>

          <tbody>
            {slicedUsers.map((user, idx) => (
              <tr key={user.id}>
                <td>{startIndex + idx + 1}</td>

                <td>
                  {user.email}
                  <br />
                    <Link
                    href={`/admin/reports?userId=${user.id}`}
                    className="btn text-light btn-sm mt-1"
                    style={{
                        backgroundColor: 'rgba(130, 65, 0, 0.9)',
                        border: '1px solid #ff9100',
                    }}
                    >
                    View User Reports
                    </Link>
                </td>

                <td>{user.role}</td>

                <td>
                    <Link
                    href={`/user/${user.id}`}
                    className="btn text-light btn-sm"
                    style={{
                        backgroundColor: 'rgba(0, 65, 130, 0.9)',
                        border: '1px solid #0399de',
                    }}
                    >
                    View Profile
                    </Link>
                </td>

                <td>
                  <UserPrivilegeControl user={user} />
                </td>
              </tr>
            ))}

            {slicedUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        {traversalCtrls}
      </Card>
    </Container>
  );
};

export default AdminUserManagement;
