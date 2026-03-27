"use client"

import * as React from "react"
import { ImageUp, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ImageCropUploadDialog } from "@/components/admin/image-crop-upload-dialog"
import { RemoveImageButton } from "@/components/admin/remove-image-button"

/** Mesma proporcao do card na lista de produtos (`compact`): `aspect-[4/3]`. */
export const PRODUCT_CARD_IMAGE_ASPECT = 4 / 3

/** Mesma proporcao do card de grupo: retrato `aspect-[9/10]` (~1/3 menos alto que 3/5). */
export const GROUP_CARD_IMAGE_ASPECT = 9 / 10

type ImageUrlOrUploadFieldProps = {
  id: string
  label: string
  value: string
  onChange: (url: string) => void
  token: string | undefined
  disabled?: boolean
  hint?: string
  /** Proporcao da moldura de recorte (react-easy-crop), alinhada ao card. */
  cropAspect: number
  cropTitle: string
  cropDescription: string
  /** Exibe acao de limpar URL / preview (padrao: true quando ha valor). */
  allowRemove?: boolean
}

export function ImageUrlOrUploadField({
  id,
  label,
  value,
  onChange,
  token,
  disabled,
  hint,
  cropAspect,
  cropTitle,
  cropDescription,
  allowRemove = true,
}: ImageUrlOrUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [cropOpen, setCropOpen] = React.useState(false)
  const [cropSrc, setCropSrc] = React.useState<string | null>(null)

  function onFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !token) return
    const reader = new FileReader()
    reader.onload = () => {
      setCropSrc(reader.result as string)
      setCropOpen(true)
    }
    reader.readAsDataURL(file)
  }

  function handleCropDialogChange(open: boolean) {
    setCropOpen(open)
    if (!open) {
      setCropSrc(null)
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor={id}>{label}</Label>
          <Input
            id={id}
            type="url"
            inputMode="url"
            placeholder="https://..."
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
          />
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onFileSelected}
        />
        <Button
          type="button"
          variant="outline"
          className="h-11 shrink-0 gap-2"
          disabled={disabled || !token}
          title={token ? "Enviar imagem do computador" : "Faca login para enviar imagens"}
          onClick={() => inputRef.current?.click()}
        >
          <ImageUp className="size-4" />
          <span className="hidden sm:inline">Enviar</span>
        </Button>
        {allowRemove && value.trim() ? (
          <RemoveImageButton
            variant="field"
            showLabel
            disabled={disabled}
            onRemove={() => onChange("")}
          />
        ) : null}
      </div>
      {value ? (
        <div className="border-border/70 bg-muted/30 flex max-h-36 max-w-[13rem] items-center justify-center overflow-hidden rounded-lg border sm:max-h-40 sm:max-w-[15rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="max-h-36 max-w-full object-contain sm:max-h-40" />
        </div>
      ) : null}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}

      <ImageCropUploadDialog
        open={cropOpen}
        onOpenChange={handleCropDialogChange}
        imageSrc={cropSrc}
        aspect={cropAspect}
        title={cropTitle}
        description={cropDescription}
        token={token}
        onUploaded={(url) => onChange(url)}
      />
    </div>
  )
}
