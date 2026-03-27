"use client"

import * as React from "react"
import { AuthHero } from "@/components/layout/auth-hero"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

export default function SignUpPage() {
    const router = useRouter()
    const [loading, setLoading] = React.useState(false)
    const [name, setName] = React.useState("")
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [confirmPassword, setConfirmPassword] = React.useState("")
    const [formError, setFormError] = React.useState<string | null>(null)

    async function handleSignUp(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setFormError(null)

        const trimmedName = name.trim()
        const normalizedEmail = email.trim().toLowerCase()
        const trimmedPassword = password.trim()
        const trimmedConfirm = confirmPassword.trim()

        if (!trimmedName || !normalizedEmail || !trimmedPassword || !trimmedConfirm) {
            setFormError("Preencha todos os campos.")
            return
        }
        if (trimmedPassword.length < 8) {
            setFormError("A senha deve ter no minimo 8 caracteres.")
            return
        }
        if (trimmedPassword !== trimmedConfirm) {
            setFormError("As senhas nao conferem.")
            return
        }

        setLoading(true)
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ?? process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8081"}/api/v1/auth/register`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: trimmedName,
                        email: normalizedEmail,
                        password: trimmedPassword,
                    }),
                }
            )

            if (!response.ok) {
                const payload = (await response.json().catch(() => null)) as
                    | { code?: string; message?: string; details?: string[] }
                    | null
                if (payload?.code === "auth.signup.email.already-used") {
                    setFormError("Este email ja esta em uso.")
                } else if (payload?.details && payload.details.length > 0) {
                    setFormError(payload.details[0] || "Nao foi possivel criar a conta.")
                } else {
                    setFormError(payload?.message || "Nao foi possivel criar a conta.")
                }
                return
            }

            const tokenPayload = (await response.json()) as {
                accessToken: string
                refreshToken: string
                expiresIn: number
            }

            const authResult = await signIn("credentials", {
                redirect: false,
                email: normalizedEmail,
                name: trimmedName,
                backendAccessToken: tokenPayload.accessToken,
                backendRefreshToken: tokenPayload.refreshToken,
                backendAccessTokenExpiresAt: Date.now() + tokenPayload.expiresIn * 1000,
            })

            if (authResult?.error) {
                setFormError("Conta criada, mas nao foi possivel autenticar automaticamente. Entre com email e senha.")
                await router.push("/sign-in")
                return
            }

            await router.push("/admin/dashboard")
        } catch {
            setFormError("Nao foi possivel criar a conta no momento.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen md:grid md:grid-cols-2">
            <AuthHero slogan="Crie sua conta para comecar a organizar lojas, links e campanhas em um unico lugar." />

            <section className="auth-form-surface flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-sm space-y-6">
                    <div className="space-y-2 text-left">
                        <p className="text-sm text-muted-foreground">Crie sua conta</p>
                        <h2 className="text-2xl font-semibold tracking-tight">Cadastro no affidock</h2>
                        <p className="text-sm text-muted-foreground">
                            Crie sua conta com email e senha para comecar.
                        </p>
                    </div>

                    <form className="space-y-4" onSubmit={handleSignUp}>
                        <Field label="Nome" htmlFor="name">
                            <Input
                                id="name"
                                type="text"
                                placeholder="Seu nome"
                                value={name}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    setName(event.target.value)
                                }}
                                aria-invalid={formError ? "true" : "false"}
                                required
                            />
                        </Field>
                        <Field label="Email" htmlFor="email">
                            <Input
                                id="email"
                                type="email"
                                placeholder="voce@exemplo.com"
                                value={email}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    setEmail(event.target.value)
                                }}
                                aria-invalid={formError ? "true" : "false"}
                                required
                            />
                        </Field>
                        <Field label="Senha" htmlFor="password">
                            <PasswordInput
                                id="password"
                                placeholder="Sua senha"
                                value={password}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    setPassword(event.target.value)
                                }}
                                aria-invalid={formError ? "true" : "false"}
                                required
                            />
                        </Field>
                        <Field label="Confirmar senha" htmlFor="password-confirm">
                            <PasswordInput
                                id="password-confirm"
                                placeholder="Confirme sua senha"
                                showLabel="Mostrar confirmacao de senha"
                                hideLabel="Ocultar confirmacao de senha"
                                value={confirmPassword}
                                onChange={(event) => {
                                    if (formError) setFormError(null)
                                    setConfirmPassword(event.target.value)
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
                        <Button size="lg" type="submit" className="h-11 w-full" disabled={loading}>
                            {loading ? "Criando conta..." : "Criar conta"}
                        </Button>
                    </form>

                    <p className="text-sm text-muted-foreground">
                        Ja tem conta?{" "}
                        <Link href="/sign-in" className="text-foreground underline-offset-4 hover:underline">
                            Entrar
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    )
}

