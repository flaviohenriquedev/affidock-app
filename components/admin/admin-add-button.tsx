"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"

type AdminAddButtonProps = {
  label: string
  onClick: () => void
  className?: string
  /** Só ícone abaixo de `sm` (label segue em aria-label e title). */
  compactOnMobile?: boolean
}

export function AdminAddButton({ label, onClick, className, compactOnMobile }: AdminAddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "border-border/70 bg-card/80 text-foreground focus-visible:ring-ring inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border py-0 text-sm font-medium shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none hover:bg-muted/60 sm:h-10",
        compactOnMobile ? "px-2 sm:px-3" : "px-3",
        className
      )}
    >
      <span className="inline-flex shrink-0 items-center justify-center" aria-hidden>
        <Plus className="text-primary size-4" />
      </span>
      <span className={cn("whitespace-nowrap", compactOnMobile && "hidden sm:inline")}>{label}</span>
    </button>
  )
}
