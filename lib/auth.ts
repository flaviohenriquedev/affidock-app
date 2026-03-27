import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import type { NextAuthOptions } from "next-auth"
import type { JWT } from "next-auth/jwt"

type AugmentedJWT = JWT & {
  email?: string
  picture?: string
  name?: string
  backendAccessToken?: string
  backendRefreshToken?: string
  backendAccessTokenExpiresAt?: number
}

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
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" },
        image: { label: "Image", type: "text" },
        backendAccessToken: { label: "Access Token", type: "text" },
        backendRefreshToken: { label: "Refresh Token", type: "text" },
        backendAccessTokenExpiresAt: { label: "Access Expires", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.backendAccessToken || !credentials?.backendRefreshToken) {
          return null
        }

        return {
          id: credentials.email,
          email: credentials.email,
          name: credentials.name || credentials.email,
          image: credentials.image,
          backendAccessToken: credentials.backendAccessToken,
          backendRefreshToken: credentials.backendRefreshToken,
          backendAccessTokenExpiresAt: Number(credentials.backendAccessTokenExpiresAt || 0),
        } as any
      },
    }),
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true,
  callbacks: {
    async jwt({ token, user, account, profile }) {
      const augmented = token as AugmentedJWT
      if (user) {
        if (user.email) augmented.email = user.email
        if (user.image) augmented.picture = user.image
        if (user.name) augmented.name = user.name
        const localUser = user as any
        if (localUser.backendAccessToken) augmented.backendAccessToken = localUser.backendAccessToken
        if (localUser.backendRefreshToken) augmented.backendRefreshToken = localUser.backendRefreshToken
        if (localUser.backendAccessTokenExpiresAt) {
          augmented.backendAccessTokenExpiresAt = Number(localUser.backendAccessTokenExpiresAt)
        }
      }

      if (account?.provider === "google") {
        const exchanged = await exchangeGoogleToken({
          email: augmented.email ?? "",
          name: augmented.name ?? "",
          picture: augmented.picture,
          googleSubject: (profile as { sub?: string } | undefined)?.sub,
        })
        augmented.backendAccessToken = exchanged.accessToken
        augmented.backendRefreshToken = exchanged.refreshToken
        augmented.backendAccessTokenExpiresAt = Date.now() + exchanged.expiresIn * 1000
      }

      if (
        augmented.backendRefreshToken &&
        augmented.backendAccessTokenExpiresAt &&
        Date.now() > augmented.backendAccessTokenExpiresAt - 10_000
      ) {
        const refreshed = await refreshBackendToken(augmented.backendRefreshToken)
        augmented.backendAccessToken = refreshed.accessToken
        augmented.backendRefreshToken = refreshed.refreshToken
        augmented.backendAccessTokenExpiresAt = Date.now() + refreshed.expiresIn * 1000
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
      session.backendAccessToken = augmented.backendAccessToken
      session.backendRefreshToken = augmented.backendRefreshToken
      return session
    },
  },
}

export const handler = NextAuth(authOptions)

const BACKEND_URL = process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8081"

type TokenPayload = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

async function exchangeGoogleToken(payload: {
  email: string
  name: string
  picture?: string
  googleSubject?: string
}): Promise<TokenPayload> {
  const response = await fetch(`${BACKEND_URL}/api/v1/auth/google/exchange`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    throw new Error("Backend auth exchange falhou.")
  }
  return (await response.json()) as TokenPayload
}

async function refreshBackendToken(refreshToken: string): Promise<TokenPayload> {
  const response = await fetch(`${BACKEND_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  })
  if (!response.ok) {
    throw new Error("Refresh token do backend falhou.")
  }
  return (await response.json()) as TokenPayload
}

