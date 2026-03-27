"use client"

import * as React from "react"
import { Camera, Loader2, Search } from "lucide-react"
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
import { PRODUCT_CARD_IMAGE_ASPECT } from "@/components/admin/image-url-or-upload-field"
import { ImageCropUploadDialog } from "@/components/admin/image-crop-upload-dialog"
import { ImageSourcePickerDialog } from "@/components/admin/image-source-picker-dialog"
import { RemoveImageButton } from "@/components/admin/remove-image-button"
import { httpRequest } from "@/lib/api/http-client"
import { showApiToast } from "@/lib/api/toast-api-error"
import { toast } from "@/hooks/use-toast"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

/** Matches backend ProductService enrich source strings */
const ENRICH_SOURCE_LABELS: Record<string, string> = {
  "meta-og-jsonld": "Extração genérica (Open Graph / JSON-LD)",
  "domain-shopee": "Shopee",
  "domain-mercado-livre": "Mercado Livre",
  "domain-amazon-br": "Amazon BR",
  "domain-hotmart": "Hotmart",
  "domain-kiwify": "Kiwify",
  "domain-monetizze": "Monetizze",
}

const ENRICH_WARNING_LABELS: Record<string, string> = {
  "products.enrich.name.missing": "Nome do produto não encontrado na página.",
  "products.enrich.image.missing": "Imagem do produto não encontrada na página.",
  "products.enrich.price.missing": "Preço não encontrado na página.",
}

function labelEnrichSource(source: string | null | undefined): string | null {
  if (!source || !source.trim()) return null
  return ENRICH_SOURCE_LABELS[source] ?? source
}

function labelEnrichWarnings(keys: string[] | null | undefined): string[] {
  if (!keys?.length) return []
  return keys.map((k) => ENRICH_WARNING_LABELS[k] ?? k)
}

export type CreateProductPayload = {
  name: string
  accentHex: string
  affiliateUrl: string
  imageUrl: string | null
  producerName: string
  originalPriceCents: number | null
  salePriceCents: number
}

type CreateProductDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (product: CreateProductPayload) => Promise<void> | void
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
  const { data: session } = useSession()
  const [name, setName] = React.useState("")
  const [accentHex, setAccentHex] = React.useState("#605dff")
  const [affiliateUrl, setAffiliateUrl] = React.useState("")
  const [imageUrl, setImageUrl] = React.useState("")
  const [producerName, setProducerName] = React.useState("")
  const [originalPriceMasked, setOriginalPriceMasked] = React.useState("R$ 0,00")
  const [salePriceMasked, setSalePriceMasked] = React.useState("R$ 0,00")
  const [enriching, setEnriching] = React.useState(false)
  const [enrichSource, setEnrichSource] = React.useState<string | null>(null)
  const [enrichWarnings, setEnrichWarnings] = React.useState<string[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const [sourcePickerOpen, setSourcePickerOpen] = React.useState(false)
  const [cropOpen, setCropOpen] = React.useState(false)
  const [cropSrc, setCropSrc] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      return
    }
    setName(initialProduct?.name ?? "")
    setAccentHex(initialProduct?.accentHex ?? "#605dff")
    setAffiliateUrl(initialProduct?.affiliateUrl ?? "")
    setImageUrl(initialProduct?.imageUrl ?? "")
    setProducerName(initialProduct?.producerName ?? "")
    setOriginalPriceMasked(formatBrlFromCents(initialProduct?.originalPriceCents ?? 0))
    setSalePriceMasked(formatBrlFromCents(initialProduct?.salePriceCents ?? 0))
    setEnrichSource(null)
    setEnrichWarnings([])
    setError(null)
  }, [open, initialProduct])

  const imagePreview = resolveApiUrl(imageUrl.trim() || null)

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
    const trimmedImageUrl = imageUrl.trim()
    if (trimmedImageUrl) {
      try {
        new URL(trimmedImageUrl)
      } catch {
        setError("Informe uma URL de imagem valida (ex.: https://site.com/imagem.jpg).")
        return
      }
    }
    const trimmedProducerName = producerName.trim()
    if (!trimmedProducerName) {
      setError("Informe o nome do produtor.")
      return
    }
    const originalPriceCents = parseBrlMaskedToCents(originalPriceMasked)
    const salePriceCents = parseBrlMaskedToCents(salePriceMasked)
    if (salePriceCents <= 0) {
      setError("Informe um preco de venda valido.")
      return
    }
    if (originalPriceCents !== null && originalPriceCents > 0 && originalPriceCents < salePriceCents) {
      setError("O preco original deve ser maior ou igual ao preco de venda.")
      return
    }
    setError(null)
    await onCreate({
      name: trimmedName,
      accentHex,
      affiliateUrl: trimmedUrl,
      imageUrl: trimmedImageUrl || null,
      producerName: trimmedProducerName,
      originalPriceCents: originalPriceCents && originalPriceCents > 0 ? originalPriceCents : null,
      salePriceCents,
    })
    onOpenChange(false)
  }

  async function handleEnrichFromLink() {
    const trimmedUrl = affiliateUrl.trim()
    if (!trimmedUrl) {
      setError("Informe o link de afiliado para buscar dados automaticamente.")
      return
    }
    try {
      new URL(trimmedUrl)
    } catch {
      setError("Informe uma URL valida (ex.: https://site.com/produto).")
      return
    }
    if (!session?.backendAccessToken) {
      setError("Sessao invalida. Entre novamente.")
      return
    }
    setError(null)
    setEnriching(true)
    try {
      const response = await httpRequest<{
        name?: string | null
        imageUrl?: string | null
        producerName?: string | null
        originalPriceCents?: number | null
        salePriceCents?: number | null
        source?: string | null
        warnings?: string[]
      }>("/api/v1/products/enrich-from-url", {
        method: "POST",
        token: session.backendAccessToken,
        body: JSON.stringify({ affiliateUrl: trimmedUrl }),
      })

      if (response.name) setName(response.name)
      if (response.imageUrl) setImageUrl(response.imageUrl)
      if (response.producerName) setProducerName(response.producerName)
      if (response.originalPriceCents !== null && response.originalPriceCents !== undefined) {
        setOriginalPriceMasked(formatBrlFromCents(response.originalPriceCents))
      }
      if (response.salePriceCents !== null && response.salePriceCents !== undefined) {
        setSalePriceMasked(formatBrlFromCents(response.salePriceCents))
      }
      setEnrichSource(response.source ?? null)
      setEnrichWarnings(response.warnings ?? [])
      if (response.warnings && response.warnings.length > 0) {
        toast.warning("Alguns dados nao puderam ser preenchidos automaticamente.")
      } else {
        toast.success("Dados do produto preenchidos automaticamente.")
      }
    } catch (err) {
      showApiToast(err)
    } finally {
      setEnriching(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-lg sm:max-w-xl md:max-w-2xl lg:max-w-3xl"
          aria-describedby="create-product-desc"
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription id="create-product-desc">
              Cadastre um produto para organizar sua estrutura de links afiliados.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <section className="border-border/70 bg-card overflow-hidden rounded-xl border md:col-span-2">
              <div className="relative aspect-[4/3] min-h-[12rem] w-full sm:min-h-[13rem] sm:max-h-[min(40vh,320px)]">
                {imagePreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <div
                      className="absolute inset-x-0 bottom-0 h-1"
                      style={{ backgroundColor: accentHex }}
                      aria-hidden
                    />
                  </>
                ) : (
                  <div
                    className="absolute inset-0 bg-muted/40"
                    style={{
                      background: `linear-gradient(145deg, ${HEX_RE.test(accentHex) ? accentHex : "#605dff"}28 0%, transparent 65%)`,
                    }}
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 z-[1] bg-gradient-to-t from-black/60 via-black/25 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
                  <label htmlFor="product-name-hero" className="sr-only">
                    Nome do produto
                  </label>
                  <Input
                    id="product-name-hero"
                    name="name"
                    autoComplete="off"
                    placeholder="Nome do produto"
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
                    title="Alterar imagem do produto"
                    aria-label="Alterar imagem do produto"
                  >
                    <Camera className="size-4" />
                  </button>
                  {imagePreview ? (
                    <RemoveImageButton
                      variant="toolbar"
                      title="Remover imagem do produto"
                      onRemove={() => setImageUrl("")}
                    />
                  ) : null}
                </div>
              </div>
            </section>

            <div className="grid gap-2">
              <Label htmlFor="product-producer-name">Produtor</Label>
              <Input
                id="product-producer-name"
                name="producerName"
                placeholder="Ex.: Escola Para Detailers"
                autoComplete="off"
                value={producerName}
                onChange={(e) => setProducerName(e.target.value)}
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
                  className="min-w-0 flex-1 font-mono text-sm"
                />
              </div>
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="product-affiliate-url">Link de afiliado</Label>
              <div className="flex gap-2">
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
                  className="min-w-0 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-[7.25rem] shrink-0 gap-2 px-3"
                  onClick={handleEnrichFromLink}
                  disabled={enriching}
                  title="Buscar dados automaticamente"
                >
                  {enriching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                  <span className="hidden sm:inline">Buscar</span>
                </Button>
              </div>
              {labelEnrichSource(enrichSource) ? (
                <p className="text-muted-foreground text-xs">
                  Fonte da extração: <span className="text-foreground font-medium">{labelEnrichSource(enrichSource)}</span>
                </p>
              ) : null}
              {enrichWarnings.length > 0 ? (
                <ul className="text-muted-foreground list-inside list-disc text-xs">
                  {labelEnrichWarnings(enrichWarnings).map((line, i) => (
                    <li key={`${line}-${i}`}>{line}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 md:col-span-2">
              <div className="grid gap-2">
                <Label htmlFor="product-original-price">Preco original</Label>
                <Input
                  id="product-original-price"
                  name="originalPrice"
                  inputMode="numeric"
                  placeholder="R$ 0,00"
                  value={originalPriceMasked}
                  onChange={(e) => setOriginalPriceMasked(formatBrlMaskInput(e.target.value))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="product-sale-price">Preco de venda</Label>
                <Input
                  id="product-sale-price"
                  name="salePrice"
                  inputMode="numeric"
                  placeholder="R$ 0,00"
                  value={salePriceMasked}
                  onChange={(e) => setSalePriceMasked(formatBrlMaskInput(e.target.value))}
                />
              </div>
            </div>
            {error ? (
              <p className="text-destructive text-sm md:col-span-2" role="alert">
                {error}
              </p>
            ) : null}
            <DialogFooter className="gap-2 sm:gap-2 md:col-span-2">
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
        title="Imagem do produto"
        onPickFile={handlePickedFile}
        onApplyUrl={(url) => setImageUrl(url)}
      />

      <ImageCropUploadDialog
        open={cropOpen}
        onOpenChange={handleCropDialogChange}
        imageSrc={cropSrc}
        aspect={PRODUCT_CARD_IMAGE_ASPECT}
        title="Ajustar imagem do produto"
        description="Recorte na mesma proporcao do card na lista (4:3). Depois a imagem e enviada para o armazenamento do app, como a foto de perfil."
        token={session?.backendAccessToken}
        onUploaded={(url) => setImageUrl(url)}
      />
    </>
  )
}

function formatBrlMaskInput(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, "")
  if (!digits) return "R$ 0,00"
  const cents = Number(digits)
  return formatBrlFromCents(cents)
}

function parseBrlMaskedToCents(maskedValue: string): number {
  const digits = maskedValue.replace(/\D/g, "")
  if (!digits) return 0
  return Number(digits)
}

function formatBrlFromCents(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(cents / 100)
}
