"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"

type AdminAddButtonProps = {
  label: string
  onClick: () => void
  className?: string
}

/**
 * Botão quadrado com "+" que, em telas com hover fino, expande e revela o rótulo.
 * Em touch / mobile, o rótulo fica sempre visível ao lado do ícone (hover não existe).
 */
export function AdminAddButton({ label, onClick, className }: AdminAddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "group border-border/70 bg-card/80 text-foreground hover:border-primary/30 hover:bg-muted/60 focus-visible:ring-ring inline-flex h-10 w-10 min-w-10 shrink-0 items-center justify-center gap-0 overflow-hidden rounded-xl border px-0 shadow-sm backdrop-blur-sm transition-[width,min-width,background-color,border-color,box-shadow,gap,padding] duration-300 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        /* Desktop / hover: expande */
        "sm:hover:min-w-[min(100%,13.5rem)] sm:hover:w-auto sm:hover:justify-start sm:hover:gap-2 sm:hover:px-3",
        className
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center" aria-hidden>
        <Plus className="text-primary size-[1.125rem] transition-transform duration-300 group-hover:scale-105 group-active:scale-95" />
      </span>
      <span
        className={cn(
          "text-sm font-medium whitespace-nowrap transition-[opacity,max-width] duration-300 ease-out",
          "max-w-0 overflow-hidden opacity-0",
          "sm:group-hover:max-w-[12rem] sm:group-hover:opacity-100 sm:group-focus-visible:max-w-[12rem] sm:group-focus-visible:opacity-100"
        )}
      >
        {label}
      </span>
    </button>
  )
}
