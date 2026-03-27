"use client"

import * as React from "react"
import { Package, Store } from "lucide-react"

import { cn } from "@/lib/utils"

export type AdminSegmentTabKey = "stores" | "products"

type AdminSegmentTabsProps = {
  value: AdminSegmentTabKey
  onValueChange: (value: AdminSegmentTabKey) => void
  className?: string
}

const tabs: { id: AdminSegmentTabKey; label: string; description: string; icon: typeof Store }[] = [
  { id: "stores", label: "Lojas", description: "Parceiros e marketplaces", icon: Store },
  { id: "products", label: "Produtos", description: "Itens que voce promove", icon: Package },
]

export function AdminSegmentTabs({ value, onValueChange, className }: AdminSegmentTabsProps) {
  return (
    <div
      className={cn(
        "bg-muted/35 flex w-full flex-col gap-1 rounded-2xl p-1 ring-1 ring-border/60 sm:inline-flex sm:w-auto sm:flex-row sm:items-stretch",
        className
      )}
      role="tablist"
      aria-label="Area do painel"
    >
      {tabs.map((tab) => {
        const selected = value === tab.id
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            id={`admin-tab-${tab.id}`}
            aria-controls={`admin-panel-${tab.id}`}
            onClick={() => onValueChange(tab.id)}
            className={cn(
              "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-[color,background-color,box-shadow,transform] duration-200 sm:min-h-0 sm:min-w-[11.5rem] sm:px-4 sm:py-2.5",
              selected
                ? "bg-background text-foreground shadow-sm ring-1 ring-primary/25"
                : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
            )}
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg transition-colors",
                selected ? "bg-primary/12 text-primary" : "bg-muted/50 text-muted-foreground"
              )}
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold tracking-tight">{tab.label}</span>
              <span className="text-muted-foreground block text-xs leading-snug">{tab.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
