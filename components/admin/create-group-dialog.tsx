"use client"

import * as React from "react"
import { Camera } from "lucide-react"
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
import { Field } from "@/components/ui/field"
import { GROUP_CARD_IMAGE_ASPECT } from "@/components/admin/image-url-or-upload-field"
import { ImageCropUploadDialog } from "@/components/admin/image-crop-upload-dialog"
import { ImageSourcePickerDialog } from "@/components/admin/image-source-picker-dialog"
import { RemoveImageButton } from "@/components/admin/remove-image-button"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"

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
  const [sourcePickerOpen, setSourcePickerOpen] = React.useState(false)
  const [cropOpen, setCropOpen] = React.useState(false)
  const [cropSrc, setCropSrc] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    setName(initialGroup?.name ?? "")
    setBrandHex(initialGroup?.brandHex ?? "#605dff")
    setIconSlug(initialGroup?.iconSlug ?? "")
    setCoverImageUrl(initialGroup?.coverImageUrl ?? "")
    setError(null)
  }, [open, initialGroup])

  const coverPreview = resolveApiUrl(coverImageUrl.trim() || null)

  function handleCropDialogChange(next: boolean) {
    setCropOpen(next)
    if (!next) setCropSrc(null)
  }

  function handlePickedFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      setCropSrc(reader.result as string)
      setCropOpen(true)
    }
    reader.readAsDataURL(file)
  }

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
    if (trimmedSlug && !SLUG_RE.test(trimmedSlug)) {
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
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg sm:max-w-xl" aria-describedby="create-group-desc">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription id="create-group-desc">
              Defina a identidade visual do grupo e, se quiser, uma capa para os cards.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <section className="border-border/70 bg-card overflow-hidden rounded-xl border">
              <div className="relative aspect-[9/10] mx-auto w-full max-w-sm sm:max-w-md">
                {coverPreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coverPreview} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                      aria-hidden
                    />
                  </>
                ) : (
                  <div
                    className="absolute inset-0 bg-muted/50"
                    style={{
                      background: `linear-gradient(145deg, ${HEX_RE.test(brandHex) ? brandHex : "#605dff"}30 0%, transparent 60%)`,
                    }}
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-3 pt-8 sm:p-4 sm:pt-10">
                  <label htmlFor="group-name-hero" className="sr-only">
                    Nome do grupo
                  </label>
                  <Input
                    id="group-name-hero"
                    name="name"
                    autoComplete="organization"
                    placeholder="Nome do grupo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border border-border/45 bg-background/95 text-foreground font-normal shadow-sm placeholder:font-normal placeholder:text-muted-foreground/55 focus-visible:border-border/55 focus-visible:shadow-none focus-visible:ring-1 focus-visible:ring-ring/25 focus-visible:ring-offset-0 sm:text-base md:text-lg"
                  />
                </div>
                <div className="absolute right-3 top-3 z-[2] flex flex-col gap-2">
                  <button
                    type="button"
                    className="bg-background/90 inline-flex size-9 items-center justify-center rounded-full border border-border/70 shadow-sm backdrop-blur-sm transition hover:bg-background"
                    onClick={() => setSourcePickerOpen(true)}
                    title="Alterar imagem de capa"
                    aria-label="Alterar imagem de capa"
                  >
                    <Camera className="size-4" />
                  </button>
                  {coverPreview ? (
                    <RemoveImageButton
                      variant="toolbar"
                      title="Remover imagem de capa"
                      onRemove={() => setCoverImageUrl("")}
                    />
                  ) : null}
                </div>
              </div>
            </section>

            <div className="grid gap-2">
              <span className="text-sm font-medium leading-none">Cor da marca</span>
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

            <Field
              htmlFor="group-icon-slug"
              label={
                <>
                  Slug do icone -{" "}
                  <a
                    href="https://simpleicons.org"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary font-normal underline-offset-4 hover:underline"
                  >
                    Simple Icons
                  </a>
                </>
              }
            >
              <Input
                id="group-icon-slug"
                name="iconSlug"
                placeholder="Opcional se houver capa (ex.: shopee)"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={iconSlug}
                onChange={(e) => setIconSlug(e.target.value.toLowerCase())}
                className="font-mono text-sm"
              />
            </Field>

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

      <ImageSourcePickerDialog
        open={sourcePickerOpen}
        onOpenChange={setSourcePickerOpen}
        title="Imagem de capa do grupo"
        onPickFile={handlePickedFile}
        onApplyUrl={(url) => setCoverImageUrl(url)}
      />

      <ImageCropUploadDialog
        open={cropOpen}
        onOpenChange={handleCropDialogChange}
        imageSrc={cropSrc}
        aspect={GROUP_CARD_IMAGE_ASPECT}
        title="Ajustar imagem de capa do grupo"
        description="Recorte na mesma proporcao do card do grupo (9:10 retrato). A imagem e salva no mesmo armazenamento do app que a foto de perfil."
        token={session?.backendAccessToken}
        onUploaded={(url) => setCoverImageUrl(url)}
      />
    </>
  )
}
