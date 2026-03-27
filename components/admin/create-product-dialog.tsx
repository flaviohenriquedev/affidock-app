"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProductCardData } from "@/lib/admin/mock-data"

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

export type CreateProductPayload = Pick<ProductCardData, "name" | "accentHex" | "affiliateUrl">

type CreateProductDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (product: CreateProductPayload) => void
  initialProduct?: CreateProductPayload | null
  title?: string
  submitLabel?: string
}

export function CreateProductDialog({
  open,
  onOpenChange,
  onCreate,
  initialProduct = null,
  title = "Novo produto",
  submitLabel = "Criar produto",
}: CreateProductDialogProps) {
  const [name, setName] = React.useState("")
  const [accentHex, setAccentHex] = React.useState("#605dff")
  const [affiliateUrl, setAffiliateUrl] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      return
    }
    setName(initialProduct?.name ?? "")
    setAccentHex(initialProduct?.accentHex ?? "#605dff")
    setAffiliateUrl(initialProduct?.affiliateUrl ?? "")
    setError(null)
  }, [open, initialProduct])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError("Informe o nome do produto.")
      return
    }
    if (!HEX_RE.test(accentHex)) {
      setError("Use uma cor em hexadecimal com 6 digitos (ex.: #605dff).")
      return
    }
    const trimmedUrl = affiliateUrl.trim()
    if (!trimmedUrl) {
      setError("Informe o link de afiliado.")
      return
    }
    try {
      new URL(trimmedUrl)
    } catch {
      setError("Informe uma URL valida (ex.: https://site.com/produto).")
      return
    }
    setError(null)
    onCreate({
      name: trimmedName,
      accentHex,
      affiliateUrl: trimmedUrl,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby="create-product-desc">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription id="create-product-desc">
            Cadastre um produto para organizar sua estrutura de links afiliados.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="product-name">Nome do produto</Label>
            <Input
              id="product-name"
              name="name"
              autoComplete="off"
              placeholder="Ex.: Kit Afiliado Pro"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="product-accent">Cor de destaque</Label>
            <div className="flex gap-2">
              <input
                id="product-accent-color"
                type="color"
                aria-label="Seletor de cor de destaque"
                className="border-input size-11 shrink-0 cursor-pointer rounded-lg border bg-transparent p-0.5"
                value={HEX_RE.test(accentHex) ? accentHex : "#605dff"}
                onChange={(e) => setAccentHex(e.target.value)}
              />
              <Input
                id="product-accent"
                name="accentHex"
                placeholder="#605dff"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={accentHex}
                onChange={(e) => setAccentHex(e.target.value)}
                className="flex-1 font-mono text-sm"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="product-affiliate-url">Link de afiliado</Label>
            <Input
              id="product-affiliate-url"
              name="affiliateUrl"
              type="url"
              inputMode="url"
              placeholder="https://..."
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
            />
          </div>
          {error ? (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          ) : null}
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
