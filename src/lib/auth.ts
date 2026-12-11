import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from './prisma';
import bcrypt from 'bcrypt';

declare module 'next-auth' {
  interface Session {
    user: {
      role?: string;
      privilege?: string;
      id: string;
    } & DefaultSession['user'];
  }
}

export const { auth, signIn, signOut, handlers } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'john@foo.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (
          !credentials ||
          typeof credentials.email !== 'string' ||
          typeof credentials.password !== 'string'
        ) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || typeof user.password !== 'string') return null;
        if (user.privilege === 'BANNED') return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isValid) return null;

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.email,
          role: user.role,
          privilege: user.privilege,
        };
      },
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
  },
  callbacks: {
    jwt({ token, user }) {
      const currentToken = token as typeof token & {
        id?: string;
        role?: string;
        privilege?: string;
      };

      if (user) {
        const authUser = user as typeof user & {
          role?: string;
          privilege?: string;
        };

        currentToken.id = user.id;
        currentToken.role = authUser.role;
        currentToken.privilege = authUser.privilege;
      }

      return currentToken;
    },

    session({ session, token }) {
      const currentToken = token as typeof token & {
        id?: string;
        role?: string;
        privilege?: string;
      };

      return {
        ...session,
        user: {
          ...session.user,
          role: currentToken.role,
          privilege: currentToken.privilege,
          id: currentToken.id as string,
        },
      };
    },
  },
});
