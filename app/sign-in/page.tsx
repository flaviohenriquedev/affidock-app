"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthHero } from "@/components/layout/auth-hero"

export default function SignInPage() {
    const router = useRouter()
    const [loading, setLoading] = React.useState(false)

    return (
        <main className="min-h-screen md:grid md:grid-cols-2">
            <AuthHero slogan="Organize suas lojas e links de afiliado em um painel rapido, limpo e pronto para escalar." />

            <section className="auth-form-surface flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-sm space-y-6">
                    <div className="space-y-2 text-left">
                        <p className="text-sm text-muted-foreground">Acesse sua conta</p>
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Entrar no affidock
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Entre com email/senha ou Google.
                        </p>
                    </div>

                    <form className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor="email">
                                Email
                            </label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="voce@exemplo.com"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium" htmlFor="password">
                                    Senha
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-xs text-muted-foreground transition hover:text-foreground"
                                >
                                    Esqueci minha senha
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Sua senha"
                                required
                            />
                        </div>
                        <Button
                            size="lg"
                            type="button"
                            className="h-11 w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                            onClick={() => router.push("/admin/dashboard")}
                        >
                            Logar
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            type="button"
                            variant="outline"
                            className="h-11 w-full border-border/70 bg-transparent hover:bg-muted"
                        >
                            <Link href="/sign-up">Criar conta</Link>
                        </Button>
                    </form>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border/70" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                ou
              </span>
                        </div>
                    </div>

                    <Button
                        size="lg"
                        className="h-11 w-full gap-2 border border-border/70 bg-background text-foreground hover:bg-muted"
                        disabled={loading}
                        onClick={() => {
                            setLoading(true)
                            signIn("google", { callbackUrl: "/admin/dashboard" }).finally(
                                () => setLoading(false)
                            )
                        }}
                    >
                        <GoogleIcon />
                        {loading ? "Redirecionando..." : "Continuar com Google"}
                    </Button>

                    <p className="text-xs text-muted-foreground">
                        Ao continuar, voce concorda com os termos e politica de privacidade.
                    </p>
                </div>
            </section>
        </main>
    )
}

function GoogleIcon() {
    return (
        <svg
            aria-hidden="true"
            className="size-4"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M23.76 12.27c0-.79-.07-1.56-.2-2.3H12.24v4.36h6.48a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.28-2.1 3.56-5.2 3.56-8.71Z"
                fill="#4285F4"
            />
            <path
                d="M12.24 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.02c-1.08.72-2.45 1.14-4.06 1.14-3.12 0-5.76-2.1-6.7-4.93H1.54v3.12A11.99 11.99 0 0 0 12.24 24Z"
                fill="#34A853"
            />
            <path
                d="M5.54 14.29a7.2 7.2 0 0 1 0-4.58V6.59H1.54a12 12 0 0 0 0 10.82l4-3.12Z"
                fill="#FBBC05"
            />
            <path
                d="M12.24 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C18.18 1.17 15.47 0 12.24 0A11.99 11.99 0 0 0 1.54 6.59l4 3.12c.94-2.83 3.58-4.94 6.7-4.94Z"
                fill="#EA4335"
            />
        </svg>
    )
}
