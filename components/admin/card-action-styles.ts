import { cn } from "@/lib/utils"

/** Base pill for edit/delete on product cards — reuse for group edit to match. */
export const cardActionButtonBase =
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"

export const cardEditButtonColors =
  "border-emerald-600/80 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-400 dark:hover:bg-emerald-950/70"

export const cardDeleteButtonColors =
  "border-red-600/75 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/65 dark:bg-red-950/45 dark:text-red-400 dark:hover:bg-red-950/65"

export const cardEditButtonClassName = cn(cardActionButtonBase, cardEditButtonColors)

export const cardDeleteButtonClassName = cn(cardActionButtonBase, cardDeleteButtonColors)
