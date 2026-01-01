import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "./lib/prisma";
import { DatabaseError, findUserByGoogleId } from "./service/user";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account }) {
      // Persist the OAuth access_token to the token right after signin
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like an access_token from a provider
      session.accessToken = token.accessToken as string;
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          // ユーザーがデータベースに存在するか確認 (service関数を利用)
          const existingUser = await findUserByGoogleId(user.email, {
            id: true,
          });

          // ユーザーが存在しない場合は作成
          if (!existingUser) {
            console.log(`新規ユーザーを作成します: ${user.email}`);
            await prisma.user.create({
              data: {
                googleId: user.email,
                role: "USER", // デフォルトロール
              },
            });
            console.log(`ユーザー作成成功: ${user.email}`);
          }
          return true; // 認証成功
        } catch (error) {
          console.error(
            "ユーザー確認または作成中にエラーが発生しました:",
            error,
          );
          if (error instanceof DatabaseError) {
            // DatabaseError の場合、詳細をログに出力し、ログインを拒否
            console.error("DatabaseError during signIn:", error.originalError);
          }
          return false; // エラー時はログインを拒否
        }
      }
      return false; // Googleプロバイダー以外、またはメールがない場合はログインを拒否
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
});

// Types for authenticated session
declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      id?: string;
      name?: string;
      email?: string;
      image?: string;
    };
  }

  interface JWT {
    accessToken?: string;
  }
}
