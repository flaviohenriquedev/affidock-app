"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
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
import { GROUP_CARD_IMAGE_ASPECT, ImageUrlOrUploadField } from "@/components/admin/image-url-or-upload-field"

const HEX_RE = /^#[0-9A-Fa-f]{6}$/
const SLUG_RE = /^[a-z0-9-]+$/

export type CreateGroupPayload = {
  name: string
  brandHex: string
  iconSlug: string
  coverImageUrl: string | null
}

type CreateGroupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (group: CreateGroupPayload) => Promise<void> | void
  initialGroup?: CreateGroupPayload | null
  title?: string
  submitLabel?: string
}

export function CreateGroupDialog({
  open,
  onOpenChange,
  onCreate,
  initialGroup,
  title = "Novo grupo",
  submitLabel = "Criar grupo",
}: CreateGroupDialogProps) {
  const { data: session } = useSession()
  const [name, setName] = React.useState("")
  const [brandHex, setBrandHex] = React.useState("#605dff")
  const [iconSlug, setIconSlug] = React.useState("")
  const [coverImageUrl, setCoverImageUrl] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    setName(initialGroup?.name ?? "")
    setBrandHex(initialGroup?.brandHex ?? "#605dff")
    setIconSlug(initialGroup?.iconSlug ?? "")
    setCoverImageUrl(initialGroup?.coverImageUrl ?? "")
    setError(null)
  }, [open, initialGroup])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedSlug = iconSlug.trim().toLowerCase()
    if (!trimmedName) {
      setError("Informe o nome do grupo.")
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
    const trimmedCover = coverImageUrl.trim()
    await onCreate({
      name: trimmedName,
      brandHex,
      iconSlug: trimmedSlug,
      coverImageUrl: trimmedCover ? trimmedCover : null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby="create-group-desc">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription id="create-group-desc">
            Preencha os dados do grupo. O slug do icone corresponde ao nome no{" "}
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
            <Label htmlFor="group-name">Nome do grupo</Label>
            <Input
              id="group-name"
              name="name"
              autoComplete="organization"
              placeholder="Ex.: Grupo Marketplace Brasil"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="group-brand">Cor da marca</Label>
            <div className="flex gap-2">
              <input
                id="group-brand-color"
                type="color"
                aria-label="Seletor de cor da marca"
                className="border-input size-11 shrink-0 cursor-pointer rounded-lg border bg-transparent p-0.5"
                value={HEX_RE.test(brandHex) ? brandHex : "#605dff"}
                onChange={(e) => setBrandHex(e.target.value)}
              />
              <Input
                id="group-brand"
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
            <Label htmlFor="group-icon-slug">Slug do icone (Simple Icons)</Label>
            <Input
              id="group-icon-slug"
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
          <ImageUrlOrUploadField
            id="group-cover-image"
            label="Imagem de capa (opcional)"
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            token={session?.backendAccessToken}
            cropAspect={GROUP_CARD_IMAGE_ASPECT}
            cropTitle="Ajustar imagem de capa do grupo"
            cropDescription="Recorte na mesma proporcao do card do grupo (5:3). A imagem e salva no mesmo armazenamento do app que a foto de perfil."
            hint="Cole uma URL ou use Enviar para escolher arquivo, ajustar o recorte e salvar."
          />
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

