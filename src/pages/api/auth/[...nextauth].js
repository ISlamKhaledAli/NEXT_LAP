import NextAuth from 'next-auth';
import GithubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID || 'dummy_github_id',
      clientSecret: process.env.GITHUB_SECRET || 'dummy_github_secret',
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID || 'dummy_google_id',
      clientSecret: process.env.GOOGLE_SECRET || 'dummy_google_secret',
    }),
    CredentialsProvider({
      name: 'Mock Credentials',
      credentials: {
        username: { label: "Username", type: "text", placeholder: "admin" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Allow instant login for development/testing
        if (credentials?.username === 'admin' && credentials?.password === 'password') {
          return { id: '1', name: 'Test Admin', email: 'admin@example.com' };
        }
        return null;
      }
    })
  ],
  secret: process.env.NEXTAUTH_SECRET || 'a-very-long-and-secure-random-secret-key',
  pages: {
    signIn: '/auth/signin',
  },
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub;
      }
      return session;
    }
  }
};

export default NextAuth(authOptions);
