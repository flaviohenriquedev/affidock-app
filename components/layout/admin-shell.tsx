"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import * as React from "react"
import { signOut, useSession } from "next-auth/react"
import { ChevronLeft, ChevronRight, KeyRound, LayoutGrid, Link2, LogOut, Menu, UserRound, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/ui/password-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { httpRequest } from "@/lib/api/http-client"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"
import { showApiToast } from "@/lib/api/toast-api-error"
import { toast } from "@/hooks/use-toast"

type AdminShellProps = {
  children: React.ReactNode
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
}

const navItems = [
  { icon: LayoutGrid, label: "Dashboard", href: "/admin/dashboard" },
  { icon: Link2, label: "Links Afiliados", href: "/admin/affiliate-links" },
]

function renderNavButtons({
  mode,
  collapsed,
  pathname,
  onNavigate,
}: {
  mode: "mobile" | "desktop"
  collapsed: boolean
  pathname: string
  onNavigate?: () => void
}) {
  return navItems.map((item) => {
    const isDesktopCollapsed = mode === "desktop" && collapsed
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

    return (
      <Link
        key={item.label}
        href={item.href}
        onClick={onNavigate}
        title={isDesktopCollapsed ? item.label : undefined}
        aria-label={isDesktopCollapsed ? item.label : undefined}
        className={cn(
          "group cursor-pointer flex w-full min-w-0 items-center rounded-lg px-2 text-sm transition-colors",
          mode === "mobile" && "min-h-11 gap-2 py-1",
          mode === "desktop" && "h-10",
          mode === "desktop" && (collapsed ? "mx-auto w-10 justify-center gap-0 px-0" : "gap-2"),
          isActive
            ? "bg-background text-foreground ring-1 ring-primary/25 shadow-sm"
            : "text-muted-foreground hover:bg-background/70 hover:text-foreground hover:ring-1 hover:ring-primary/20"
        )}
      >
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center transition-colors",
            isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary"
          )}
        >
          <item.icon className="size-4 shrink-0" aria-hidden />
        </span>
        <span
          className={cn(
            "min-w-0 truncate text-left transition-[opacity] duration-200 ease-out",
            mode === "mobile" && "flex-1",
            mode === "desktop" &&
              (collapsed
                ? "pointer-events-none w-0 max-w-0 shrink overflow-hidden opacity-0"
                : "flex-1 opacity-100")
          )}
        >
          {item.label}
        </span>
      </Link>
    )
  })
}

export function AdminShell({ children, user }: AdminShellProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [changePasswordOpen, setChangePasswordOpen] = React.useState(false)
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [savingPassword, setSavingPassword] = React.useState(false)
  const [avatarImageFailed, setAvatarImageFailed] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => setAvatarImageFailed(false), [user.image])

  React.useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [])

  React.useEffect(() => {
    if (!mobileNavOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileNavOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [mobileNavOpen])

  React.useEffect(() => {
    if (!mobileNavOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileNavOpen])

  const displayName = user.name || "Usuario Affidock"
  const displayEmail = user.email || "email@exemplo.com"
  const userAvatarUrl = resolveApiUrl(user.image)
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError(null)

    const trimmedCurrent = currentPassword.trim()
    const trimmedNew = newPassword.trim()
    const trimmedConfirm = confirmPassword.trim()

    if (!trimmedCurrent || !trimmedNew || !trimmedConfirm) {
      setPasswordError("Preencha senha atual, nova senha e confirmacao.")
      return
    }
    if (trimmedNew.length < 8) {
      setPasswordError("A nova senha deve ter no minimo 8 caracteres.")
      return
    }
    if (trimmedNew !== trimmedConfirm) {
      setPasswordError("A confirmacao da nova senha nao confere.")
      return
    }
    if (!session?.backendAccessToken) {
      setPasswordError("Sessao invalida. Entre novamente.")
      return
    }

    setSavingPassword(true)
    try {
      await httpRequest<void>("/api/v1/users/me/password/change", {
        method: "PATCH",
        token: session.backendAccessToken,
        body: JSON.stringify({
          currentPassword: trimmedCurrent,
          newPassword: trimmedNew,
        }),
      })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setChangePasswordOpen(false)
      toast.success("Senha alterada com sucesso.")
    } catch (error) {
      showApiToast(error)
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="bg-background flex h-[100dvh] min-h-0 flex-col md:flex-row">
      <div className="border-border/70 bg-card flex min-h-[calc(3.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center gap-3 border-b px-3 pt-[env(safe-area-inset-top,0px)] md:hidden">
        <Button variant="ghost" size="icon" className="size-10 shrink-0 cursor-pointer" type="button" aria-label="Abrir menu" onClick={() => setMobileNavOpen(true)}>
          <Menu className="size-5" />
        </Button>
        <p className="text-lg tracking-tight"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
      </div>

      <aside className={cn("border-border/70 bg-card hidden h-full shrink-0 flex-col border-r transition-[width] duration-300 ease-out md:flex", collapsed ? "w-[76px]" : "w-[268px]")}>
        <div className={cn("flex h-16 min-h-16 items-center gap-2 px-3", collapsed ? "justify-center" : "justify-between")}>
          <div className={cn("min-w-0 overflow-hidden transition-[opacity] duration-200 ease-out", collapsed ? "w-0 opacity-0" : "flex-1 opacity-100")}>
            <p className="text-lg tracking-tight whitespace-nowrap"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
          </div>
          <Button variant="ghost" size="icon" className="size-8 shrink-0 cursor-pointer" aria-expanded={!collapsed} aria-label={collapsed ? "Expandir menu lateral" : "Recolher menu lateral"} onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </Button>
        </div>
        <nav className={cn("mt-4 flex flex-col gap-1", collapsed ? "px-2" : "px-3")}>
          {renderNavButtons({ mode: "desktop", collapsed, pathname })}
        </nav>
      </aside>

      {mobileNavOpen ? (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMobileNavOpen(false)} />
          <aside className="border-border/70 bg-card fixed left-0 top-0 z-50 flex h-[100dvh] max-h-[100dvh] w-[min(288px,88vw)] flex-col border-r pt-[env(safe-area-inset-top,0px)] shadow-xl md:hidden">
            <div className="flex min-h-14 shrink-0 items-center justify-between border-b border-border/70 px-3">
              <p className="text-lg tracking-tight"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
              <Button variant="ghost" size="icon" className="size-10 cursor-pointer" type="button" aria-label="Fechar menu" onClick={() => setMobileNavOpen(false)}><X className="size-5" /></Button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
              {renderNavButtons({
                mode: "mobile",
                collapsed,
                pathname,
                onNavigate: () => setMobileNavOpen(false),
              })}
            </nav>
          </aside>
        </>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="border-border/70 bg-card relative z-40 min-h-14 shrink-0 border-b md:h-16 md:min-h-0">
          <div className="flex h-full items-center justify-end p-3 md:p-4">
            <div ref={menuRef} className="relative flex w-full items-center justify-end gap-2 sm:gap-3 md:w-auto">
              <div className="max-w-[calc(100%-3.5rem)] min-w-0 text-right sm:max-w-[65%] md:max-w-none">
                <span className="text-foreground block truncate text-xs font-medium leading-tight md:text-[13px]">{displayName}</span>
                <span className="text-muted-foreground mt-0.5 block truncate text-[11px] md:text-xs">{displayEmail}</span>
              </div>
              <button type="button" onClick={() => setMenuOpen((value) => !value)} className="ring-border/60 hover:ring-primary/30 cursor-pointer shrink-0 rounded-full ring-2 transition hover:scale-[1.01]" aria-label="Abrir menu do usuario">
                {userAvatarUrl && !avatarImageFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={userAvatarUrl} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full object-cover sm:size-10 md:size-11" onError={() => setAvatarImageFailed(true)} />
                ) : (
                  <div className="bg-muted text-muted-foreground grid size-9 place-items-center rounded-full text-xs font-semibold sm:size-10 sm:text-sm md:size-11">{initials}</div>
                )}
              </button>
              {menuOpen ? (
                <div className="bg-popover text-popover-foreground absolute right-0 top-full z-[220] mt-2 w-[min(100%,13rem)] max-w-[13rem] rounded-xl border border-border/70 p-1.5 shadow-xl">
                  <Link
                    href="/admin/profile"
                    onClick={() => setMenuOpen(false)}
                    className="hover:bg-muted flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition"
                  >
                    <UserRound className="size-4" aria-hidden />
                    Meu perfil
                  </Link>
                  <div className="border-border/70 my-1 border-t" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setPasswordError(null)
                      setCurrentPassword("")
                      setNewPassword("")
                      setConfirmPassword("")
                      setChangePasswordOpen(true)
                    }}
                    className="hover:bg-muted flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition"
                  >
                    <KeyRound className="size-4" aria-hidden />
                    Alterar senha
                  </button>
                  <div className="border-border/70 my-1 border-t" />
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/sign-in" })}
                    className="hover:bg-muted flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Sair do sistema
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:p-4 md:p-6 md:pb-6">{children}</main>
      </div>

      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="sm:max-w-md" aria-describedby="change-password-desc">
          <DialogHeader>
            <DialogTitle>Alterar senha</DialogTitle>
            <DialogDescription id="change-password-desc">
              Informe sua senha atual e defina uma nova senha de acesso.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleChangePassword}>
            <Field label="Senha atual" htmlFor="current-password">
              <PasswordInput
                id="current-password"
                placeholder="Digite sua senha atual"
                value={currentPassword}
                onChange={(event) => {
                  if (passwordError) setPasswordError(null)
                  setCurrentPassword(event.target.value)
                }}
                required
              />
            </Field>
            <Field label="Nova senha" htmlFor="new-password">
              <PasswordInput
                id="new-password"
                placeholder="Digite a nova senha"
                value={newPassword}
                onChange={(event) => {
                  if (passwordError) setPasswordError(null)
                  setNewPassword(event.target.value)
                }}
                required
              />
            </Field>
            <Field label="Confirmar nova senha" htmlFor="confirm-password">
              <PasswordInput
                id="confirm-password"
                placeholder="Confirme a nova senha"
                value={confirmPassword}
                onChange={(event) => {
                  if (passwordError) setPasswordError(null)
                  setConfirmPassword(event.target.value)
                }}
                required
              />
            </Field>
            {passwordError ? (
              <p className="text-sm text-destructive" role="alert">
                {passwordError}
              </p>
            ) : null}
            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={() => setChangePasswordOpen(false)} disabled={savingPassword}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Salvando..." : "Alterar senha"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
