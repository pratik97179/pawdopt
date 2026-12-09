import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { getDb } from "../db/client";
import { accounts, sessions, users, verificationTokens } from "../db/schema";
import { getMailer } from "../mail/createMailer";
import { SIGN_IN_LINK_HOURS, sendSignInLink } from "./signInEmail";

export const { auth, signIn, signOut, handlers } = NextAuth(() => ({
  adapter: DrizzleAdapter(getDb(), {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "database" },
  trustHost: true,
  pages: { signIn: "/sign-in", error: "/sign-in" },
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: { ...session.user, id: user.id, role: user.role ?? null },
    }),
  },
  providers: [
    Resend({
      from: process.env.EMAIL_FROM,
      maxAge: SIGN_IN_LINK_HOURS * 60 * 60,
      sendVerificationRequest: sendSignInLink(getMailer),
    }),
  ],
}));
