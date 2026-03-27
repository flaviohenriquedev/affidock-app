"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { AuthHero } from "@/components/layout/auth-hero"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"

export default function SignInPage() {
    const router = useRouter()
    const [loading, setLoading] = React.useState(false)
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [formError, setFormError] = React.useState<string | null>(null)
    const [formSuccess, setFormSuccess] = React.useState<string | null>(null)
    const [setupModalOpen, setSetupModalOpen] = React.useState(false)
    const [setupEmail, setSetupEmail] = React.useState("")
    const [setupPassword, setSetupPassword] = React.useState("")
    const [setupConfirmPassword, setSetupConfirmPassword] = React.useState("")
    const [setupError, setSetupError] = React.useState<string | null>(null)
    const [setupLoading, setSetupLoading] = React.useState(false)

    async function handleLocalLogin(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setFormError(null)
        setFormSuccess(null)
        setLoading(true)
        try {
            const loginResponse = await fetch(`${process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ?? process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8081"}/api/v1/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            })

            if (!loginResponse.ok) {
                const errorPayload = (await loginResponse.json().catch(() => null)) as { code?: string; message?: string } | null
                if (errorPayload?.code === "auth.user.not.registered") {
                    setFormError("Usuario nao cadastrado.")
                } else if (errorPayload?.code === "auth.account.google.only") {
                    setSetupEmail(email.trim())
                    setSetupPassword("")
                    setSetupConfirmPassword("")
                    setSetupError(null)
                    setSetupModalOpen(true)
                } else if (errorPayload?.code === "auth.credentials.invalid") {
                    setFormError("Credenciais invalidas.")
                } else {
                    setFormError(errorPayload?.message || "Nao foi possivel autenticar.")
                }
                return
            }

            const tokenPayload = (await loginResponse.json()) as {
                accessToken: string
                refreshToken: string
                expiresIn: number
            }

            const profileResponse = await fetch(
                `${process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ?? process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8081"}/api/v1/users/me`,
                {
                    headers: {
                        Authorization: `Bearer ${tokenPayload.accessToken}`,
                    },
                }
            ).catch(() => null)

            const profilePayload = profileResponse?.ok
                ? ((await profileResponse.json()) as { name?: string; avatarUrl?: string })
                : null

            const authResult = await signIn("credentials", {
                redirect: false,
                email,
                name: profilePayload?.name || email,
                image: resolveApiUrl(profilePayload?.avatarUrl),
                backendAccessToken: tokenPayload.accessToken,
                backendRefreshToken: tokenPayload.refreshToken,
                backendAccessTokenExpiresAt: Date.now() + tokenPayload.expiresIn * 1000,
            })

            if (authResult?.error) {
                setFormError("Credenciais invalidas.")
                return
            }

            await router.push("/admin/dashboard")
        } catch {
            setFormError("Nao foi possivel autenticar no momento.")
        } finally {
            setLoading(false)
        }
    }

    async function handleSetupPassword(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSetupError(null)

        const trimmedEmail = setupEmail.trim()
        const trimmedPassword = setupPassword.trim()
        const trimmedConfirm = setupConfirmPassword.trim()

        if (!trimmedPassword || !trimmedConfirm) {
            setSetupError("Informe e confirme a senha.")
            return
        }
        if (trimmedPassword.length < 8) {
            setSetupError("A senha deve ter no minimo 8 caracteres.")
            return
        }
        if (trimmedPassword !== trimmedConfirm) {
            setSetupError("As senhas nao conferem.")
            return
        }

        setSetupLoading(true)
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ?? process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8081"}/api/v1/auth/password/setup`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: trimmedEmail, password: trimmedPassword }),
                }
            )

            if (!response.ok) {
                const errorPayload = (await response.json().catch(() => null)) as { message?: string } | null
                setSetupError(errorPayload?.message || "Nao foi possivel definir a senha.")
                return
            }

            setSetupModalOpen(false)
            setPassword(trimmedPassword)
            setFormError(null)
            setFormSuccess("Senha definida com sucesso. Agora faca login com email e senha.")
        } catch {
            setSetupError("Nao foi possivel definir a senha no momento.")
        } finally {
            setSetupLoading(false)
        }
    }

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

                    <form className="space-y-4" onSubmit={handleLocalLogin}>
                        <Field label="Email" htmlFor="email">
                            <Input
                                id="email"
                                type="email"
                                placeholder="voce@exemplo.com"
                                value={email}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    if (formSuccess) setFormSuccess(null)
                                    setEmail(event.target.value)
                                }}
                                aria-invalid={formError ? "true" : "false"}
                                required
                            />
                        </Field>
                        <Field
                            label="Senha"
                            htmlFor="password"
                            labelTrailing={
                                <Link
                                    href="/forgot-password"
                                    className="text-xs text-muted-foreground transition hover:text-foreground"
                                >
                                    Esqueci minha senha
                                </Link>
                            }
                        >
                            <PasswordInput
                                id="password"
                                placeholder="Sua senha"
                                value={password}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    if (formSuccess) setFormSuccess(null)
                                    setPassword(event.target.value)
                                }}
                                aria-invalid={formError ? "true" : "false"}
                                required
                            />
                        </Field>
                        {formError ? (
                            <p className="text-sm text-destructive" role="alert">
                                {formError}
                            </p>
                        ) : null}
                        {formSuccess ? (
                            <p className="text-sm text-green-600" role="status">
                                {formSuccess}
                            </p>
                        ) : null}
                        <Button
                            size="lg"
                            type="submit"
                            className="h-11 w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                            disabled={loading}
                        >
                            {loading ? "Autenticando..." : "Logar"}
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

            <Dialog open={setupModalOpen} onOpenChange={setSetupModalOpen}>
                <DialogContent className="sm:max-w-md" aria-describedby="setup-password-desc">
                    <DialogHeader>
                        <DialogTitle>Conta criada com Google</DialogTitle>
                        <DialogDescription id="setup-password-desc">
                            Defina uma senha para entrar com email/senha ou continue com Google.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="space-y-4" onSubmit={handleSetupPassword}>
                        <Field label="Email" htmlFor="setup-email">
                            <Input id="setup-email" value={setupEmail} disabled />
                        </Field>
                        <Field label="Senha" htmlFor="setup-password">
                            <PasswordInput
                                id="setup-password"
                                placeholder="Digite sua senha"
                                value={setupPassword}
                                onChange={(event) => {
                                    if (setupError) setSetupError(null)
                                    setSetupPassword(event.target.value)
                                }}
                                required
                            />
                        </Field>
                        <Field label="Confirmar senha" htmlFor="setup-confirm-password">
                            <PasswordInput
                                id="setup-confirm-password"
                                placeholder="Confirme sua senha"
                                value={setupConfirmPassword}
                                onChange={(event) => {
                                    if (setupError) setSetupError(null)
                                    setSetupConfirmPassword(event.target.value)
                                }}
                                required
                            />
                        </Field>
                        {setupError ? (
                            <p className="text-sm text-destructive" role="alert">
                                {setupError}
                            </p>
                        ) : null}
                        <DialogFooter className="gap-2 sm:gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="gap-2"
                                disabled={setupLoading || loading}
                                onClick={() => {
                                    setLoading(true)
                                    signIn("google", { callbackUrl: "/admin/dashboard" }).finally(() => setLoading(false))
                                }}
                            >
                                <GoogleIcon />
                                Continuar com Google
                            </Button>
                            <Button type="submit" disabled={setupLoading}>
                                {setupLoading ? "Salvando..." : "Definir senha"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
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
