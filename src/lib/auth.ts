import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import { db } from './db';
import { authenticator } from 'otplib';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        totpCode: { label: '2FA Code', type: 'text', placeholder: 'Optional' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) return null;

        const isValidPassword = await compare(
          credentials.password,
          user.passwordHash
        );

        if (!isValidPassword) return null;

        // Check TOTP if enabled
        if (user.totpEnabled && user.totpSecret) {
          if (!credentials.totpCode) return null;
          const isValidTotp = authenticator.verify({
            token: credentials.totpCode,
            secret: user.totpSecret,
          });
          if (!isValidTotp) return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          theme: user.theme,
          currency: user.currency,
          timezone: user.timezone,
          onboardingDone: user.onboardingDone,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.theme = (user as any).theme;
        token.currency = (user as any).currency;
        token.timezone = (user as any).timezone;
        token.onboardingDone = (user as any).onboardingDone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).theme = token.theme;
        (session.user as any).currency = token.currency;
        (session.user as any).timezone = token.timezone;
        (session.user as any).onboardingDone = token.onboardingDone;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};