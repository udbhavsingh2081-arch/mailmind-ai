import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name: string | null
      email: string | null
      image: string | null
    }
    accessToken?: string
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      checks: ["state"],
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.modify",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) {
        token.accessToken = account.access_token
      }
      return token
    },
    async session({ session, user, token }) {
      if (user?.id) {
        session.user.id = user.id
      } else if (token?.sub) {
        session.user.id = token.sub
      }
      
      if (token?.accessToken) {
        session.accessToken = token.accessToken as string
      } else if (session.user?.id) {
        const account = await prisma.account.findFirst({
          where: { userId: session.user.id, provider: 'google' },
        })
        if (account) {
          session.accessToken = account.access_token ?? undefined
        }
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
