"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Pencil } from "lucide-react"
import { cardEditButtonClassName } from "@/components/admin/card-action-styles"
import { cn } from "@/lib/utils"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"
import { googleStyleInitials } from "@/lib/initials"

export type GroupCardData = {
  id: string
  name: string
  productCount: number
  brandHex: string
  iconSlug?: string | null
  coverImageUrl?: string | null
}

type GroupCardProps = {
  group: GroupCardData
  href?: string
  className?: string
  onEdit?: (group: GroupCardData) => void
}

export function GroupCard({ group, href, className, onEdit }: GroupCardProps) {
  const [logoFailed, setLogoFailed] = React.useState(false)
  const hexForUrl = group.brandHex.replace("#", "")
  const slug = group.iconSlug?.trim() ?? ""
  const logoSrc = slug ? `https://cdn.simpleicons.org/${slug}/${hexForUrl}` : ""
  const coverResolved = resolveApiUrl(group.coverImageUrl ?? null)
  const hasCover = Boolean(coverResolved)
  const showSimpleIcon = Boolean(slug) && !hasCover && !logoFailed

  const initials = googleStyleInitials(group.name)

  const content = (
    <>
      <figure className="relative flex aspect-[9/10] w-full items-center justify-center overflow-hidden px-4 py-5 sm:px-5 sm:py-6">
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
        {!hasCover && showSimpleIcon ? (
          <div className="relative z-10">
            <Image
              src={logoSrc}
              alt={group.name}
              width={72}
              height={72}
              className="h-11 w-11 object-contain drop-shadow-sm sm:h-12 sm:w-12"
              unoptimized
              onError={() => setLogoFailed(true)}
            />
          </div>
        ) : !hasCover ? (
          <div
            className="relative z-10 grid size-14 place-items-center rounded-full border border-border/40 bg-background/85 text-base font-semibold tracking-tight shadow-sm backdrop-blur-sm sm:size-16 sm:text-lg"
            style={{ color: group.brandHex }}
            aria-hidden
          >
            {initials}
          </div>
        ) : null}
      </figure>

      <div className="card-body flex flex-1 flex-col gap-1.5 p-3 pt-2">
        <h3 className="text-sm font-semibold leading-tight tracking-tight sm:text-[0.9375rem]">{group.name}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
          {group.productCount} produto{group.productCount === 1 ? "" : "s"} no grupo
        </p>
      </div>
    </>
  )

  const cardClassName = cn(
    "bg-card relative flex min-h-0 min-w-0 flex-1 cursor-pointer touch-manipulation flex-col overflow-hidden rounded-lg border border-border/80 shadow-sm transition-[border-color,box-shadow] duration-200 active:opacity-95",
    "hover:shadow-md hover:border-[color:var(--group-brand)]",
    href && "focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
  )

  const style = { ["--group-brand" as string]: group.brandHex } as React.CSSProperties

  const actionsColumn = onEdit ? (
    <div className="flex shrink-0 flex-col items-center justify-start gap-1 self-stretch py-1 opacity-100 transition-all duration-200 ease-out translate-x-0 pointer-events-auto md:pointer-events-none md:translate-x-1 md:opacity-0 md:group-hover/card-row:pointer-events-auto md:group-hover/card-row:translate-x-0 md:group-hover/card-row:opacity-100">
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          onEdit(group)
        }}
        aria-label={`Editar grupo ${group.name}`}
        className={cardEditButtonClassName}
      >
        <Pencil className="size-3" strokeWidth={2} />
      </button>
    </div>
  ) : null

  const inner = href ? (
    <article className={cardClassName} style={style}>
      <Link href={href} className="block">
        {content}
      </Link>
    </article>
  ) : (
    <article className={cardClassName} style={style}>
      {content}
    </article>
  )

  if (actionsColumn) {
    return (
      <div className={cn("group/card-row flex min-w-0 items-stretch gap-1.5", className)}>
        {inner}
        {actionsColumn}
      </div>
    )
  }

  return <div className={cn("min-w-0", className)}>{inner}</div>
}
