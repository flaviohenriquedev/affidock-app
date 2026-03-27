"use client"

import * as React from "react"
import Cropper, { type Area } from "react-easy-crop"
import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { getCroppedImageBlob } from "@/lib/image-crop"
import { uploadPublicImageBlob } from "@/lib/api/upload-public-image"
import { showApiToast } from "@/lib/api/toast-api-error"

/**
 * Apenas recorte + upload de um arquivo novo.
 * Remocao da URL salva: `RemoveImageButton`, `ImageUrlOrUploadField` ou botoes do hero (grupo/produto).
 */
type ImageCropUploadDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  imageSrc: string | null
  /** Proporcao largura/altura do recorte (ex.: 4/3 produto, 9/10 grupo retrato). */
  aspect: number
  title: string
  description: string
  token: string | undefined
  onUploaded: (publicUrl: string) => void
}

export function ImageCropUploadDialog({
  open,
  onOpenChange,
  imageSrc,
  aspect,
  title,
  description,
  token,
  onUploaded,
}: ImageCropUploadDialogProps) {
  const [crop, setCrop] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<Area | null>(null)
  const [uploading, setUploading] = React.useState(false)

  React.useEffect(() => {
    if (!open || !imageSrc) {
      return
    }
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setCroppedAreaPixels(null)
  }, [open, imageSrc])

  async function handleSave() {
    if (!imageSrc || !croppedAreaPixels || !token) return
    setUploading(true)
    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels)
      const url = await uploadPublicImageBlob(token, blob, "crop.webp")
      onUploaded(url)
      onOpenChange(false)
    } catch (err) {
      showApiToast(err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/*
            aspect = largura/altura (react-easy-crop). padding-bottom % = altura/largura = 1/aspect.
            Ex.: grupo 9/10 → moldura retrato igual ao card.
          */}
          <div className="relative mx-auto w-full max-w-full overflow-hidden rounded-lg bg-muted/40">
            <div
              className="pointer-events-none w-full"
              style={{ paddingBottom: `${(1 / aspect) * 100}%` }}
              aria-hidden
            />
            <div className="absolute inset-0">
              {imageSrc ? (
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect}
                  cropShape="rect"
                  showGrid
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)}
                  style={{
                    containerStyle: {
                      width: "100%",
                      height: "100%",
                      position: "relative",
                    },
                  }}
                />
              ) : null}
            </div>
          </div>
          <div>
            <label className="text-muted-foreground text-xs">Zoom</label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
            Cancelar
          </Button>
          <Button type="button" className="gap-2" onClick={handleSave} disabled={uploading || !croppedAreaPixels || !token}>
            {uploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Enviando...
              </>
            ) : (
              "Salvar imagem"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
