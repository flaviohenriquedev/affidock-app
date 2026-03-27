import { httpRequest } from "@/lib/api/http-client"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", reject)
    image.src = src
  })
}

function scaleDown(width: number, height: number, maxSide: number): { width: number; height: number } {
  const longest = Math.max(width, height)
  if (longest <= maxSide) return { width, height }
  const ratio = maxSide / longest
  return Math.round(width * ratio) > 0
    ? { width: Math.round(width * ratio), height: Math.round(height * ratio) }
    : { width, height }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)
  let binary = ""
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

async function resizeImageFileToWebp(file: File, maxSide: number): Promise<{ base64Data: string; mimeType: string }> {
  const dataUrl = await readFileAsDataUrl(file)
  const img = await loadImage(dataUrl)
  const { width, height } = scaleDown(img.naturalWidth, img.naturalHeight, maxSide)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas indisponivel")
  ctx.drawImage(img, 0, 0, width, height)
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))), "image/webp", 0.88)
  })
  const base64Data = await blobToBase64(blob)
  return { base64Data, mimeType: "image/webp" }
}

/** Envia imagem para `/api/v1/files/upload` e devolve URL absoluta (API base + public path). */
export async function uploadPublicImageFile(token: string, file: File): Promise<string> {
  const { base64Data, mimeType } = await resizeImageFileToWebp(file, 1600)
  return uploadPublicImageBase64(token, base64Data, mimeType, "upload.webp")
}

/** Upload apos recorte (WebP no mesmo fluxo do avatar, armazenamento simulado no backend). */
export async function uploadPublicImageBlob(token: string, blob: Blob, fileName = "image.webp"): Promise<string> {
  const base64Data = await blobToBase64(blob)
  const mimeType = blob.type || "image/webp"
  return uploadPublicImageBase64(token, base64Data, mimeType, fileName)
}

async function uploadPublicImageBase64(
  token: string,
  base64Data: string,
  mimeType: string,
  fileName: string,
): Promise<string> {
  const res = await httpRequest<{ id: string; publicUrl: string }>("/api/v1/files/upload", {
    method: "POST",
    token,
    body: JSON.stringify({
      base64Data,
      mimeType,
      fileName,
    }),
  })
  const url = resolveApiUrl(res.publicUrl)
  if (!url) throw new Error("Resposta de upload sem URL publica.")
  return url
}
