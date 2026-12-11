import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

/**
 * Redirects to the login page if the user is not logged in.
 * Redirects banned users away from protected pages.
 */
export const loggedInProtectedPage = (
  session: {
    user: {
      email: string;
      id: string;
      name: string;
      privilege?: string;
    };
  } | null,
) => {
  if (!session) {
    redirect('/auth/signin');
  }

  if (session.user.privilege === 'BANNED') {
    redirect('/not-authorized');
  }
};

/**
 * Redirects non-admin users away from admin pages.
 */
export const adminProtectedPage = (
  session: {
    user: {
      email: string;
      id: string;
      name: string;
      role?: string;
      privilege?: string;
    };
  } | null,
) => {
  loggedInProtectedPage(session);

  if (session && session.user.role !== Role.ADMIN) {
    redirect('/not-authorized');
  }
};
