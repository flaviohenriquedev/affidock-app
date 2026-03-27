import { cn } from "@/lib/utils"

/** Base pill for edit/delete on product cards — reuse for group edit to match. */
export const cardActionButtonBase =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"

export const cardEditButtonColors =
  "border-emerald-600/90 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/80 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"

export const cardDeleteButtonColors =
  "border-red-600/85 bg-red-50 text-red-800 hover:bg-red-100 dark:border-red-500/75 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"

export const cardEditButtonClassName = cn(cardActionButtonBase, cardEditButtonColors)

export const cardDeleteButtonClassName = cn(cardActionButtonBase, cardDeleteButtonColors)
