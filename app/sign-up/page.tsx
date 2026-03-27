"use client"

import { AuthHero } from "@/components/layout/auth-hero"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function SignUpPage() {
    return (
        <main className="min-h-screen md:grid md:grid-cols-2">
            <AuthHero slogan="Crie sua conta para comecar a organizar lojas, links e campanhas em um unico lugar." />

            <section className="auth-form-surface flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-sm space-y-6">
                    <div className="space-y-2 text-left">
                        <p className="text-sm text-muted-foreground">Crie sua conta</p>
                        <h2 className="text-2xl font-semibold tracking-tight">Cadastro em breve</h2>
                        <p className="text-sm text-muted-foreground">
                            Esta tela ainda sera conectada ao backend de email/senha.
                        </p>
                    </div>

                    <form className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor="name">
                                Nome
                            </label>
                            <Input id="name" type="text" placeholder="Seu nome" disabled />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor="email">
                                Email
                            </label>
                            <Input id="email" type="email" placeholder="voce@exemplo.com" disabled />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor="password">
                                Senha
                            </label>
                            <Input id="password" type="password" placeholder="Sua senha" disabled />
                        </div>
                        <Button size="lg" className="h-11 w-full" disabled>
                            Criar conta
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

