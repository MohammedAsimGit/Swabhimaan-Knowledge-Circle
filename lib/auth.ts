import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? "";

// Hash the master password once, then compare against it with bcrypt.
// A pre-computed hash in ADMIN_PASSWORD_HASH wins when it is set.
let masterHash: Promise<string> | null = null;
function getMasterHash() {
  if (!masterHash) masterHash = bcrypt.hash(ADMIN_PASSWORD, 10);
  return masterHash;
}

async function passwordMatches(input: string) {
  if (ADMIN_PASSWORD_HASH) return bcrypt.compare(input, ADMIN_PASSWORD_HASH);
  if (!ADMIN_PASSWORD) return false;
  return bcrypt.compare(input, await getMasterHash());
}

export const authOptions: NextAuthOptions = {
  // In production NextAuth refuses to run without a secret. Vercel shows a
  // "Server configuration" error when this value is missing.
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = (credentials?.email ?? "").trim().toLowerCase();
        const password = credentials?.password ?? "";

        if (!ADMIN_EMAIL || !email || !password) return null;
        if (email !== ADMIN_EMAIL) return null;
        if (!(await passwordMatches(password))) return null;

        return { id: "admin", name: "Team Leader", email: ADMIN_EMAIL };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.email) token.email = user.email;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.email) session.user.email = token.email;
      return session;
    },
  },
};
