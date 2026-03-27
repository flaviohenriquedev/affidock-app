"use client"

import * as React from "react"
import { ImageUp, Link2 } from "lucide-react"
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

type ImageSourcePickerDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  urlLabel?: string
  /** Called when user picks a local file (then open crop with the file). */
  onPickFile: (file: File) => void
  /** Called when user confirms a public image URL. */
  onApplyUrl: (url: string) => void
  accept?: string
}

export function ImageSourcePickerDialog({
  open,
  onOpenChange,
  title,
  description = "Envie um arquivo do computador ou informe o link direto da imagem.",
  urlLabel = "URL da imagem",
  onPickFile,
  onApplyUrl,
  accept = "image/jpeg,image/png,image/webp",
}: ImageSourcePickerDialogProps) {
  const fileRef = React.useRef<HTMLInputElement>(null)
  const [urlDraft, setUrlDraft] = React.useState("")
  const [urlError, setUrlError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      setUrlDraft("")
      setUrlError(null)
    }
  }, [open])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    onPickFile(file)
    onOpenChange(false)
  }

  function handleApplyUrl() {
    const trimmed = urlDraft.trim()
    if (!trimmed) {
      setUrlError("Informe uma URL.")
      return
    }
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setUrlError("Use http ou https.")
        return
      }
    } catch {
      setUrlError("URL invalida.")
      return
    }
    setUrlError(null)
    onApplyUrl(trimmed)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby="image-source-picker-desc">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription id="image-source-picker-desc">{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full justify-center gap-2 px-3"
            onClick={() => fileRef.current?.click()}
          >
            <ImageUp className="size-4" />
            Enviar do computador
          </Button>
          <div className="relative flex items-center gap-3">
            <div className="bg-border h-px flex-1" aria-hidden />
            <span className="text-muted-foreground text-xs">ou</span>
            <div className="bg-border h-px flex-1" aria-hidden />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="image-source-url">{urlLabel}</Label>
            <div className="flex gap-2">
              <Input
                id="image-source-url"
                type="url"
                inputMode="url"
                placeholder="https://..."
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={urlDraft}
                onChange={(e) => {
                  setUrlDraft(e.target.value)
                  if (urlError) setUrlError(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleApplyUrl()
                  }
                }}
                className="min-w-0 flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                className="h-11 shrink-0 gap-2 px-3"
                onClick={handleApplyUrl}
              >
                <Link2 className="size-4 sm:hidden" />
                <span className="hidden sm:inline">Usar URL</span>
              </Button>
            </div>
            {urlError ? (
              <p className="text-destructive text-sm" role="alert">
                {urlError}
              </p>
            ) : null}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
