"use client"

import { Loader2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type RemoveImageButtonProps = {
  onRemove: () => void
  disabled?: boolean
  /** Ex.: durante chamada async ao backend */
  loading?: boolean
  className?: string
  /** Tooltip e aria-label */
  title?: string
  /** Mostrar texto a partir de sm (ex.: campo com URL) */
  showLabel?: boolean
  label?: string
  /** Alinhar ao padrao dos botoes redondos do hero (Camera) */
  variant?: "toolbar" | "field"
}

export function RemoveImageButton({
  onRemove,
  disabled,
  loading = false,
  className,
  title = "Remover imagem",
  showLabel = false,
  label = "Remover",
  variant = "toolbar",
}: RemoveImageButtonProps) {
  const isToolbar = variant === "toolbar"
  return (
    <Button
      type="button"
      variant="outline"
      size={isToolbar ? "icon-lg" : showLabel ? "default" : "icon"}
      disabled={disabled || loading}
      title={title}
      aria-label={title}
      onClick={onRemove}
      className={cn(
        isToolbar &&
          "rounded-full border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background",
        !isToolbar &&
          "text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive",
        !isToolbar && showLabel && "h-11 shrink-0 gap-2",
        showLabel && "sm:w-auto sm:gap-2 sm:px-3",
        className,
      )}
    >
      {loading ? <Loader2 className="size-4 shrink-0 animate-spin" /> : <Trash2 className="size-4 shrink-0" />}
      {showLabel ? <span className="hidden sm:inline">{label}</span> : null}
    </Button>
  )
}
