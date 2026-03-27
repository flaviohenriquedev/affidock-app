"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthHero } from "@/components/layout/auth-hero"

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen md:grid md:grid-cols-2">
      <AuthHero slogan="Recupere o acesso da sua conta para continuar gerenciando suas lojas e links." />

      <section className="auth-form-surface flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-2 text-left">
            <p className="text-sm text-muted-foreground">Recuperacao de acesso</p>
            <h2 className="text-2xl font-semibold tracking-tight">Esqueci minha senha</h2>
            <p className="text-sm text-muted-foreground">
              Em breve enviaremos instrucoes de recuperacao por email.
            </p>
          </div>

          <form className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <Input id="email" type="email" placeholder="voce@exemplo.com" disabled />
            </div>
            <Button size="lg" className="h-11 w-full" disabled>
              Enviar link de recuperacao
            </Button>
          </form>

          <p className="text-sm text-muted-foreground">
            Lembrou sua senha?{" "}
            <Link href="/sign-in" className="text-foreground underline-offset-4 hover:underline">
              Voltar ao login
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

