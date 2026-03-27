"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Pencil } from "lucide-react"
import { cardEditButtonClassName } from "@/components/admin/card-action-styles"
import { cn } from "@/lib/utils"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"

export type GroupCardData = {
  id: string
  name: string
  productCount: number
  brandHex: string
  iconSlug: string
  coverImageUrl?: string | null
}

const editBtnClass =
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-emerald-600/80 bg-emerald-50 text-emerald-700 shadow-sm transition-colors hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-400 dark:hover:bg-emerald-950/70"

type GroupCardProps = {
  group: GroupCardData
  href?: string
  className?: string
  onEdit?: (group: GroupCardData) => void
}

export function GroupCard({ group, href, className, onEdit }: GroupCardProps) {
  const [logoFailed, setLogoFailed] = React.useState(false)
  const hexForUrl = group.brandHex.replace("#", "")
  const logoSrc = `https://cdn.simpleicons.org/${group.iconSlug}/${hexForUrl}`
  const coverResolved = resolveApiUrl(group.coverImageUrl ?? null)

  const content = (
    <>
      <figure className="relative flex aspect-[5/3] items-center justify-center overflow-hidden px-4 py-5 sm:px-5 sm:py-6">
        {coverResolved ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverResolved} alt="" role="presentation" className="absolute inset-0 h-full w-full object-cover" />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
              aria-hidden
            />
          </>
        ) : (
          <div
            className="absolute inset-0 bg-muted/40"
            style={{
              background: `linear-gradient(145deg, ${group.brandHex}18 0%, transparent 55%)`,
            }}
          />
        )}
        <div className="relative z-10">
          {!logoFailed ? (
            <Image
              src={logoSrc}
              alt={group.name}
              width={72}
              height={72}
              className="h-11 w-11 object-contain drop-shadow-sm sm:h-12 sm:w-12"
              unoptimized
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span
              className="text-2xl font-semibold tracking-tight drop-shadow-sm sm:text-3xl"
              style={{ color: group.brandHex }}
              aria-hidden
            >
              {group.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
      </figure>

      <div className="card-body flex flex-1 flex-col gap-1.5 p-3 pt-2">
        <h3 className="text-sm font-semibold leading-tight tracking-tight sm:text-[0.9375rem]">{group.name}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
          {group.productCount} produto{group.productCount === 1 ? "" : "s"} no grupo
        </p>
      </div>
    </>
  )

  const sharedClassName = cn(
    "bg-card group relative flex cursor-pointer touch-manipulation flex-col overflow-hidden rounded-lg border border-border/80 shadow-sm transition-[border-color,box-shadow] duration-200 active:opacity-95",
    "hover:shadow-md hover:border-[color:var(--group-brand)]",
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    className,
  )

  const style = { ["--group-brand" as string]: group.brandHex } as React.CSSProperties

  if (href) {
    return (
      <article className={sharedClassName} style={style}>
        <Link href={href} className="block">
          {content}
        </Link>
        {onEdit ? (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onEdit(group)
            }}
            aria-label={`Editar grupo ${group.name}`}
            className={cn(cardEditButtonClassName, "absolute right-2 top-2 z-30")}
          >
            <Pencil className="size-3.5" strokeWidth={2} />
          </button>
        ) : null}
      </article>
    )
  }

  return (
    <article className={sharedClassName} style={style}>
      {onEdit ? (
        <button
          type="button"
          onClick={() => onEdit(group)}
          aria-label={`Editar grupo ${group.name}`}
          className={cn(cardEditButtonClassName, "absolute right-2 top-2 z-20")}
        >
          <Pencil className="size-3.5" strokeWidth={2} />
        </button>
      ) : null}
      {content}
    </article>
  )
}
