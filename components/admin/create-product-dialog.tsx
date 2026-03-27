"use client"

import * as React from "react"
import { Loader2, Search } from "lucide-react"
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
import { ImageUrlOrUploadField, PRODUCT_CARD_IMAGE_ASPECT } from "@/components/admin/image-url-or-upload-field"
import { httpRequest } from "@/lib/api/http-client"
import { showApiToast } from "@/lib/api/toast-api-error"
import { toast } from "@/hooks/use-toast"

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
  imageUrl: string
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
    if (!trimmedImageUrl) {
      setError("Informe a URL da imagem do produto.")
      return
    }
    try {
      new URL(trimmedImageUrl)
    } catch {
      setError("Informe uma URL de imagem valida (ex.: https://site.com/imagem.jpg).")
      return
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
      imageUrl: trimmedImageUrl,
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
          <div className="grid gap-2 md:col-span-2">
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
              />
              <Button
                type="button"
                variant="outline"
                className="h-11 shrink-0 gap-2 px-3"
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
          <div className="md:col-span-2">
            <ImageUrlOrUploadField
              id="product-image-url"
              label="URL da imagem"
              value={imageUrl}
              onChange={setImageUrl}
              token={session?.backendAccessToken}
              cropAspect={PRODUCT_CARD_IMAGE_ASPECT}
              cropTitle="Ajustar imagem do produto"
              cropDescription="Recorte na mesma proporcao do card na lista (4:3). Depois a imagem e enviada para o armazenamento do app, como a foto de perfil."
              hint="Cole um link ou use Enviar para escolher um arquivo, ajustar o recorte e salvar — igual ao fluxo da foto de perfil."
            />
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
