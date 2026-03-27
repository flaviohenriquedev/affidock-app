import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import type { NextAuthOptions } from "next-auth"
import type { JWT } from "next-auth/jwt"

type AugmentedJWT = JWT & { email?: string; picture?: string; name?: string }

/**
 * NextAuth v4 (App Router)
 * - Login via Google (email)
 * - Sessao via JWT (sem adapter no momento)
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true,
  callbacks: {
    async jwt({ token, user }) {
      const augmented = token as AugmentedJWT
      if (user) {
        if (user.email) augmented.email = user.email
        if (user.image) augmented.picture = user.image
        if (user.name) augmented.name = user.name
      }
      return augmented
    },
    async session({ session, token }) {
      const augmented = token as AugmentedJWT
      if (session.user) {
        if (augmented.email && !session.user.email) {
          session.user.email = augmented.email
        }
        if (augmented.picture) {
          session.user.image = augmented.picture
        }
        if (augmented.name) {
          session.user.name = augmented.name
        }
      }
      return session
    },
  },
}

export const handler = NextAuth(authOptions)

