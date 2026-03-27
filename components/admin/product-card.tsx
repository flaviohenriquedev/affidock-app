"use client"

import { Package, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export type ProductCardData = {
  id: string
  groupId: string
  name: string
  productCount: number
  accentHex: string
  affiliateUrl: string
}

type ProductCardProps = {
  product: ProductCardData
  href?: string
  className?: string
  compact?: boolean
  onEdit?: (product: ProductCardData) => void
  onDelete?: (product: ProductCardData) => void
}

export function ProductCard({ product, href, className, compact = false, onEdit, onDelete }: ProductCardProps) {
  const content = (
    <>
      <figure
        className={cn(
          "relative flex items-center justify-center",
          compact ? "aspect-[4/3] px-2 py-2.5 sm:px-2.5 sm:py-3" : "aspect-[5/3] px-4 py-5 sm:px-5 sm:py-6"
        )}
        style={{
          background: `linear-gradient(145deg, ${product.accentHex}35 0%, transparent 60%)`,
        }}
      >
        <div
          className={cn(
            "grid place-items-center rounded-lg border border-white/10 bg-background/60 backdrop-blur-sm",
            compact ? "size-10 sm:size-11" : "size-12 sm:size-14"
          )}
          style={{ color: product.accentHex }}
        >
          <Package className={cn(compact ? "size-5 sm:size-6" : "size-6 sm:size-7")} strokeWidth={1.5} />
        </div>
      </figure>

      <div className={cn("card-body flex flex-1 flex-col", compact ? "gap-1 p-2 pt-1.5" : "gap-1.5 p-3 pt-2")}>
        <h3 className={cn("font-semibold leading-tight tracking-tight", compact ? "text-xs sm:text-sm" : "text-sm sm:text-[0.9375rem]")}>
          {product.name}
        </h3>
        {!compact ? (
          <div className="card-actions mt-auto flex justify-end pt-1.5">
            <span className="bg-secondary text-secondary-foreground inline-flex h-9 min-h-9 items-center rounded-md px-3 text-xs">
              Ver produto
            </span>
          </div>
        ) : null}
      </div>
    </>
  )

  const sharedClassName = cn(
    "bg-card group flex cursor-pointer touch-manipulation flex-col overflow-hidden rounded-lg border border-border/80 shadow-sm transition-shadow active:opacity-95",
    "hover:border-primary/35 hover:shadow-md",
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
  )

  if (href) {
    return (
      <article className={cn("relative", className)}>
        <a href={href} className={sharedClassName} target="_blank" rel="noreferrer noopener">
          {content}
        </a>
        {onEdit || onDelete ? (
          <div className="absolute right-2 top-2 z-30 flex items-center gap-1">
            {onEdit ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  onEdit(product)
                }}
                aria-label={`Editar produto ${product.name}`}
                className="text-muted-foreground hover:text-foreground hover:border-primary/35 hover:bg-background/90 inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent transition-colors"
              >
                <Pencil className="size-4" />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  onDelete(product)
                }}
                aria-label={`Excluir produto ${product.name}`}
                className="text-muted-foreground hover:text-destructive hover:border-destructive/35 hover:bg-background/90 inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent transition-colors"
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        ) : null}
      </article>
    )
  }

  return (
    <article className={cn("relative", className)}>
      {onEdit || onDelete ? (
        <div className="absolute right-2 top-2 z-30 flex items-center gap-1">
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(product)}
              aria-label={`Editar produto ${product.name}`}
              className="text-muted-foreground hover:text-foreground hover:border-primary/35 hover:bg-background/90 inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent transition-colors"
            >
              <Pencil className="size-4" />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Excluir produto ${product.name}`}
              className="text-muted-foreground hover:text-destructive hover:border-destructive/35 hover:bg-background/90 inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent transition-colors"
            >
              <Trash2 className="size-4" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className={sharedClassName}>{content}</div>
    </article>
  )
}
