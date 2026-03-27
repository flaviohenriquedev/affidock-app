"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import type { StoreCardData } from "@/lib/admin/mock-data"

type StoreCardProps = {
  store: StoreCardData
  href?: string
  className?: string
}

export function StoreCard({ store, href, className }: StoreCardProps) {
  const [logoFailed, setLogoFailed] = React.useState(false)
  const hexForUrl = store.brandHex.replace("#", "")
  const logoSrc = `https://cdn.simpleicons.org/${store.iconSlug}/${hexForUrl}`

  const content = (
    <>
      <figure
        className="relative flex aspect-[5/3] items-center justify-center bg-muted/40 px-4 py-5 sm:px-5 sm:py-6"
        style={{
          background: `linear-gradient(145deg, ${store.brandHex}18 0%, transparent 55%)`,
        }}
      >
        {!logoFailed ? (
          <Image
            src={logoSrc}
            alt={store.name}
            width={72}
            height={72}
            className="h-11 w-11 object-contain sm:h-12 sm:w-12"
            unoptimized
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <span
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: store.brandHex }}
            aria-hidden
          >
            {store.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </figure>

      <div className="card-body flex flex-1 flex-col gap-1.5 p-3 pt-2">
        <h3 className="text-sm font-semibold leading-tight tracking-tight sm:text-[0.9375rem]">{store.name}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
          {store.productCount} produto{store.productCount === 1 ? "" : "s"} cadastrado
          {store.productCount === 1 ? "" : "s"}
        </p>
        <div className="card-actions mt-auto flex justify-end pt-1.5">
          <span className="bg-secondary text-secondary-foreground inline-flex h-9 min-h-9 items-center rounded-md px-3 text-xs">
            Ver loja
          </span>
        </div>
      </div>
    </>
  )

  const sharedClassName = cn(
    "bg-card group flex cursor-pointer touch-manipulation flex-col overflow-hidden rounded-lg border border-border/80 shadow-sm transition-[border-color,box-shadow] duration-200 active:opacity-95",
    "hover:shadow-md hover:border-[color:var(--store-brand)]",
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    className
  )

  const style = { ["--store-brand" as string]: store.brandHex } as React.CSSProperties

  if (href) {
    return (
      <Link href={href} className={sharedClassName} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <article className={sharedClassName} style={style}>
      {content}
    </article>
  )
}
