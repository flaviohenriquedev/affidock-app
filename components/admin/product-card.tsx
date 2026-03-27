"use client"

import Link from "next/link"
import { Package } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ProductCardData } from "@/lib/admin/mock-data"

type ProductCardProps = {
  product: ProductCardData
  href?: string
  className?: string
  compact?: boolean
}

export function ProductCard({ product, href, className, compact = false }: ProductCardProps) {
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
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    className
  )

  if (href) {
    return (
      <Link href={href} className={sharedClassName}>
        {content}
      </Link>
    )
  }

  return <article className={sharedClassName}>{content}</article>
}
