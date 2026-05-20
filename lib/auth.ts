import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db } from "@/lib/googleSheets";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const allowedEmails = (process.env.ALLOWED_EMAILS ?? "").split(",").map((e) => e.trim());
      const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true";
      if (useMock) return true;
      return allowedEmails.includes(user.email ?? "");
    },
    async session({ session }) {
      if (session.user?.email) {
        const residents = await db.getResidents();
        const matched = residents.find((r) => r.email === session.user.email);
        if (matched) {
          (session.user as typeof session.user & { role: string; residentId: string }).role = matched.role;
          (session.user as typeof session.user & { role: string; residentId: string }).residentId = matched.id;
        }
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
});
