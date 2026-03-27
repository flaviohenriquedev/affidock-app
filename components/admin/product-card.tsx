"use client"

import { Package, Pencil, Trash2 } from "lucide-react"
import { cardDeleteButtonClassName, cardEditButtonClassName } from "@/components/admin/card-action-styles"
import { cn } from "@/lib/utils"

export type ProductCardData = {
  id: string
  groupId: string
  name: string
  productCount: number
  accentHex: string
  affiliateUrl: string
  imageUrl?: string | null
  producerName?: string | null
  originalPriceCents?: number | null
  salePriceCents?: number | null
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
  const salePrice = formatCentsToBrl(product.salePriceCents)
  const originalPrice = formatCentsToBrl(product.originalPriceCents)
  const hasImage = Boolean(product.imageUrl?.trim())

  const content = (
    <>
      <figure
        className={cn(
          "relative overflow-hidden bg-muted/20",
          compact ? "aspect-[4/3]" : "aspect-[16/10]",
          hasImage && "border-b-[3px]",
        )}
        style={hasImage ? { borderBottomColor: product.accentHex } : undefined}
      >
        {hasImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.imageUrl!} alt={product.name} className="h-full w-full object-cover" />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/35 to-transparent"
              aria-hidden
            />
          </>
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ background: `linear-gradient(145deg, ${product.accentHex}35 0%, transparent 65%)` }}
          >
            <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-background/70 text-muted-foreground backdrop-blur-sm">
              <Package className="size-6" strokeWidth={1.5} />
            </div>
          </div>
        )}
      </figure>

      <div className={cn("card-body flex flex-1 flex-col", compact ? "gap-1.5 p-2.5" : "gap-2 p-3.5")}>
        <h3 className={cn("line-clamp-2 font-semibold leading-tight tracking-tight", compact ? "text-sm" : "text-[0.95rem]")}>
          {product.name}
        </h3>
        <p className="text-muted-foreground line-clamp-1 text-xs">
          {product.producerName || "Produtor nao informado"}
        </p>
        <div className="mt-auto flex items-end gap-2 pt-1">
          <span
            className={cn("font-semibold tracking-tight", compact ? "text-2xl" : "text-[2rem]")}
            style={hasImage ? { color: product.accentHex } : undefined}
          >
            {salePrice || "R$ 0,00"}
          </span>
          {originalPrice ? (
            <span className="text-muted-foreground pb-1 text-sm line-through">
              {originalPrice}
            </span>
          ) : null}
        </div>
      </div>
    </>
  )

  const sharedClassName = cn(
    "bg-card group flex cursor-pointer touch-manipulation flex-col overflow-hidden rounded-lg border border-border/80 shadow-sm transition-shadow active:opacity-95",
    "hover:border-primary/35 hover:shadow-md",
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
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
                className={cardEditButtonClassName}
              >
                <Pencil className="size-3.5" strokeWidth={2} />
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
                className={cardDeleteButtonClassName}
              >
                <Trash2 className="size-3.5" strokeWidth={2} />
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
              className={cardEditButtonClassName}
            >
              <Pencil className="size-3.5" strokeWidth={2} />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Excluir produto ${product.name}`}
              className={cardDeleteButtonClassName}
            >
              <Trash2 className="size-3.5" strokeWidth={2} />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className={sharedClassName}>{content}</div>
    </article>
  )
}

function formatCentsToBrl(value?: number | null): string | null {
  if (value === null || value === undefined) return null
  const amount = Number(value)
  if (!Number.isFinite(amount)) return null
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(amount / 100)
}
