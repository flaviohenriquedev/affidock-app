"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"

type AdminAddButtonProps = {
  label: string
  onClick: () => void
  className?: string
}

export function AdminAddButton({ label, onClick, className }: AdminAddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "border-border/70 bg-card/80 text-foreground focus-visible:ring-ring inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none hover:bg-muted/60",
        className
      )}
    >
      <span className="inline-flex shrink-0 items-center justify-center" aria-hidden>
        <Plus className="text-primary size-4" />
      </span>
      <span className="text-sm font-medium whitespace-nowrap">{label}</span>
    </button>
  )
}
