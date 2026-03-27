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
import type { StoreCardData } from "@/lib/admin/mock-data"

const HEX_RE = /^#[0-9A-Fa-f]{6}$/
const SLUG_RE = /^[a-z0-9-]+$/

export type CreateStorePayload = Pick<StoreCardData, "name" | "brandHex" | "iconSlug">

type CreateStoreDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (store: CreateStorePayload) => void
}

export function CreateStoreDialog({ open, onOpenChange, onCreate }: CreateStoreDialogProps) {
  const [name, setName] = React.useState("")
  const [brandHex, setBrandHex] = React.useState("#605dff")
  const [iconSlug, setIconSlug] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      return
    }
    setName("")
    setBrandHex("#605dff")
    setIconSlug("")
    setError(null)
  }, [open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedSlug = iconSlug.trim().toLowerCase()
    if (!trimmedName) {
      setError("Informe o nome da loja.")
      return
    }
    if (!HEX_RE.test(brandHex)) {
      setError("Use uma cor em hexadecimal com 6 digitos (ex.: #605dff).")
      return
    }
    if (!trimmedSlug) {
      setError("Informe o slug do icone (Simple Icons).")
      return
    }
    if (!SLUG_RE.test(trimmedSlug)) {
      setError("Slug do icone: apenas letras minusculas, numeros e hifens.")
      return
    }
    setError(null)
    onCreate({
      name: trimmedName,
      brandHex,
      iconSlug: trimmedSlug,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby="create-store-desc">
        <DialogHeader>
          <DialogTitle>Nova loja</DialogTitle>
          <DialogDescription id="create-store-desc">
            Preencha os dados da loja. O slug do icone corresponde ao nome no{" "}
            <a
              href="https://simpleicons.org"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              Simple Icons
            </a>
            .
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="store-name">Nome da loja</Label>
            <Input
              id="store-name"
              name="name"
              autoComplete="organization"
              placeholder="Ex.: Minha loja parceira"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="store-brand">Cor da marca</Label>
            <div className="flex gap-2">
              <input
                id="store-brand-color"
                type="color"
                aria-label="Seletor de cor da marca"
                className="border-input size-11 shrink-0 cursor-pointer rounded-lg border bg-transparent p-0.5"
                value={HEX_RE.test(brandHex) ? brandHex : "#605dff"}
                onChange={(e) => setBrandHex(e.target.value)}
              />
              <Input
                id="store-brand"
                name="brandHex"
                placeholder="#605dff"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={brandHex}
                onChange={(e) => setBrandHex(e.target.value)}
                className="flex-1 font-mono text-sm"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="store-icon-slug">Slug do icone (Simple Icons)</Label>
            <Input
              id="store-icon-slug"
              name="iconSlug"
              placeholder="ex.: shopee, mercadolibre"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={iconSlug}
              onChange={(e) => setIconSlug(e.target.value.toLowerCase())}
              className="font-mono text-sm"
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
            <Button type="submit">Criar loja</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
