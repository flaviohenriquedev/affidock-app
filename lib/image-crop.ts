import type { Area } from "react-easy-crop"

/** Mesma base que o recorte de avatar no perfil (coordenadas do react-easy-crop). */
export function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", (error) => reject(error))
    image.setAttribute("crossOrigin", "anonymous")
    image.src = url
  })
}

/**
 * Gera WebP a partir da area recortada. Limita o maior lado para nao estourar payload no upload.
 */
export async function getCroppedImageBlob(
  imageSrc: string,
  pixelCrop: Area,
  maxLongSide: number = 1600,
): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas indisponivel")

  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height

  const sw = pixelCrop.width * scaleX
  const sh = pixelCrop.height * scaleY
  const sx = pixelCrop.x * scaleX
  const sy = pixelCrop.y * scaleY

  const long = Math.max(sw, sh)
  const downscale = long > maxLongSide ? maxLongSide / long : 1

  canvas.width = Math.max(1, Math.round(sw * downscale))
  canvas.height = Math.max(1, Math.round(sh * downscale))

  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Falha ao gerar imagem"))
        else resolve(blob)
      },
      "image/webp",
      0.92,
    )
  })
}
