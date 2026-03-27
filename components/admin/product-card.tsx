"use client"

import Link from "next/link"
import { Package } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ProductCardData } from "@/lib/admin/mock-data"

type ProductCardProps = {
  product: ProductCardData
  href?: string
  className?: string
}

export function ProductCard({ product, href, className }: ProductCardProps) {
  const content = (
    <>
      <figure
        className="relative flex aspect-[5/3] items-center justify-center px-4 py-5 sm:px-5 sm:py-6"
        style={{
          background: `linear-gradient(145deg, ${product.accentHex}35 0%, transparent 60%)`,
        }}
      >
        <div
          className="grid size-12 place-items-center rounded-lg border border-white/10 bg-background/60 backdrop-blur-sm sm:size-14"
          style={{ color: product.accentHex }}
        >
          <Package className="size-6 sm:size-7" strokeWidth={1.5} />
        </div>
      </figure>

      <div className="card-body flex flex-1 flex-col gap-1.5 p-3 pt-2">
        <h3 className="text-sm font-semibold leading-tight tracking-tight sm:text-[0.9375rem]">{product.name}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
          {product.productCount} unidade{product.productCount === 1 ? "" : "s"}
        </p>
        <div className="card-actions mt-auto flex justify-end pt-1.5">
          <span className="bg-secondary text-secondary-foreground inline-flex h-9 min-h-9 items-center rounded-md px-3 text-xs">
            Ver produto
          </span>
        </div>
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
