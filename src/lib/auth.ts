import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user) {
          return null;
        }

        const validPassword = await compare(parsed.data.password, user.passwordHash);

        if (!validPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.sessionVersion = user.sessionVersion ?? token.sessionVersion;
        token.invalidated = false;
      }

      if (token.userId) {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.userId },
          select: { sessionVersion: true },
        });

        if (!currentUser) {
          return { invalidated: true };
        }

        if (token.sessionVersion == null) {
          token.sessionVersion = currentUser.sessionVersion;
          token.invalidated = false;
          return token;
        }

        if (currentUser.sessionVersion !== token.sessionVersion) {
          return { invalidated: true };
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token.invalidated) {
        return {
          ...session,
          user: undefined,
          expires: session.expires,
        };
      }

      if (session.user && token.userId) {
        session.user.id = token.userId;
      }

      return session;
    },
  },
};
