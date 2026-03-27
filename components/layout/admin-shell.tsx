"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import * as React from "react"
import { signOut } from "next-auth/react"
import { Box, ChevronLeft, ChevronRight, LayoutGrid, Menu, Store, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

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
  { icon: Store, label: "Lojas", href: "/admin/stores" },
  { icon: Box, label: "Produtos", href: "/admin/products" },
]

export function AdminShell({ children, user }: AdminShellProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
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
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const NavButtons = ({ onNavigate, mode }: { onNavigate?: () => void; mode: "mobile" | "desktop" }) => (
    <>
      {navItems.map((item) => {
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
              "group flex w-full min-w-0 items-center rounded-lg px-2 text-sm transition-colors",
              mode === "mobile" && "min-h-11 gap-2 py-1",
              mode === "desktop" && "h-10",
              mode === "desktop" && (collapsed ? "gap-0" : "gap-2"),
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
      })}
    </>
  )

  return (
    <div className="bg-background flex h-[100dvh] min-h-0 flex-col md:flex-row">
      <div className="border-border/70 bg-card flex min-h-[calc(3.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center gap-3 border-b px-3 pt-[env(safe-area-inset-top,0px)] md:hidden">
        <Button variant="ghost" size="icon" className="size-10 shrink-0" type="button" aria-label="Abrir menu" onClick={() => setMobileNavOpen(true)}>
          <Menu className="size-5" />
        </Button>
        <p className="text-lg tracking-tight"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
      </div>

      <aside className={cn("border-border/70 bg-card hidden h-full shrink-0 flex-col border-r transition-[width] duration-300 ease-out md:flex", collapsed ? "w-[76px]" : "w-[268px]")}>
        <div className="flex h-16 min-h-16 items-center justify-between gap-2 px-3">
          <div className={cn("min-w-0 overflow-hidden transition-[opacity] duration-200 ease-out", collapsed ? "w-0 opacity-0" : "flex-1 opacity-100")}>
            <p className="text-lg tracking-tight whitespace-nowrap"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
          </div>
          <Button variant="ghost" size="icon" className="size-8 shrink-0" aria-expanded={!collapsed} aria-label={collapsed ? "Expandir menu lateral" : "Recolher menu lateral"} onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </Button>
        </div>
        <nav className="mt-4 flex flex-col gap-1 px-3"><NavButtons mode="desktop" /></nav>
      </aside>

      {mobileNavOpen ? (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMobileNavOpen(false)} />
          <aside className="border-border/70 bg-card fixed left-0 top-0 z-50 flex h-[100dvh] max-h-[100dvh] w-[min(288px,88vw)] flex-col border-r pt-[env(safe-area-inset-top,0px)] shadow-xl md:hidden">
            <div className="flex min-h-14 shrink-0 items-center justify-between border-b border-border/70 px-3">
              <p className="text-lg tracking-tight"><span className="font-normal">affi</span><span className="font-semibold">dock</span></p>
              <Button variant="ghost" size="icon" className="size-10" type="button" aria-label="Fechar menu" onClick={() => setMobileNavOpen(false)}><X className="size-5" /></Button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"><NavButtons mode="mobile" onNavigate={() => setMobileNavOpen(false)} /></nav>
          </aside>
        </>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="border-border/70 relative z-20 min-h-[5rem] shrink-0 overflow-hidden border-b md:h-28 md:min-h-0">
          <div className="auth-hero-surface absolute inset-0" aria-hidden />
          <div className="auth-hero-grid absolute inset-0 opacity-[0.38] dark:opacity-[0.28]" aria-hidden />
          <div className="auth-bubble absolute -left-10 top-[6%] size-44 rounded-full bg-secondary/18 blur-3xl" aria-hidden />
          <div className="auth-bubble auth-bubble-delayed absolute top-[42%] right-[6%] size-56 rounded-full bg-primary/14 blur-3xl" aria-hidden />
          <div className="auth-bubble absolute bottom-[12%] left-[22%] size-36 rounded-full bg-primary-foreground/12 blur-3xl" aria-hidden />
          <div className="from-background/92 via-background/45 absolute inset-0 bg-gradient-to-b to-transparent dark:from-background/95 dark:via-background/55" aria-hidden />

          <div className="relative z-30 flex h-full min-h-[5rem] flex-col items-end justify-end gap-2 p-3 md:min-h-0 md:flex-row md:items-end md:justify-end md:gap-3 md:p-4">
            <div ref={menuRef} className="relative flex w-full flex-row items-end justify-end gap-3 sm:gap-4 md:w-auto">
              <div className="max-w-[calc(100%-4rem)] min-w-0 text-right sm:max-w-[65%] md:max-w-none md:pb-1">
                <span className="text-foreground block truncate text-sm font-medium leading-tight md:text-base">{displayName}</span>
                <span className="text-muted-foreground mt-0.5 block truncate text-xs md:text-sm">{displayEmail}</span>
              </div>
              <button type="button" onClick={() => setMenuOpen((value) => !value)} className="ring-border/60 hover:ring-primary/30 cursor-pointer shrink-0 rounded-full ring-2 transition hover:scale-[1.01]" aria-label="Abrir menu do usuario">
                {user.image && !avatarImageFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-12 rounded-full object-cover sm:size-14 md:size-16" onError={() => setAvatarImageFailed(true)} />
                ) : (
                  <div className="bg-muted text-muted-foreground grid size-12 place-items-center rounded-full text-base font-semibold sm:size-14 sm:text-lg md:size-16 md:text-xl">{initials}</div>
                )}
              </button>
              {menuOpen ? (
                <div className="bg-popover text-popover-foreground absolute right-0 top-full z-[90] mt-2 w-[min(100%,11rem)] max-w-[11rem] rounded-xl border border-border/70 p-1 shadow-lg sm:mt-3">
                  <button type="button" onClick={() => signOut({ callbackUrl: "/sign-in" })} className="hover:bg-muted min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm transition sm:min-h-10 sm:py-2">Sair do sistema</button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:p-4 md:p-6 md:pb-6">{children}</main>
      </div>
    </div>
  )
}
