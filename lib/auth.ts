import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db } from "@/lib/googleSheets";

const ADMIN_EMAIL = "nanna0225@gmail.com";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    authorized({ auth }) {
      // 세션 없으면 /login으로 리다이렉트
      return !!auth;
    },
    async signIn({ user }) {
      const allowedEmails = (process.env.ALLOWED_EMAILS ?? "").split(",").map((e) => e.trim());
      const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true";
      // 관리자 이메일은 항상 허용
      if (user.email === ADMIN_EMAIL) return true;
      if (useMock) return true;
      return allowedEmails.includes(user.email ?? "");
    },
    async session({ session }) {
      if (session.user?.email) {
        const resident = await db.getResidentByEmail(session.user.email);
        if (resident) {
          (session.user as typeof session.user & {
            role: string;
            residentId: string;
            yearOfTraining: number;
            isAdmin: boolean;
          }).role = resident.role;
          (session.user as typeof session.user & { role: string; residentId: string; yearOfTraining: number; isAdmin: boolean }).residentId = resident.id;
          (session.user as typeof session.user & { role: string; residentId: string; yearOfTraining: number; isAdmin: boolean }).yearOfTraining = resident.yearOfTraining;
          (session.user as typeof session.user & { role: string; residentId: string; yearOfTraining: number; isAdmin: boolean }).isAdmin = resident.role === "admin";
        }
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
});
