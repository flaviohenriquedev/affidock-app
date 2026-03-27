"use client"

import * as React from "react"
import Cropper, { type Area } from "react-easy-crop"
import { useSession } from "next-auth/react"
import { useTheme } from "next-themes"
import { Camera, ChevronDown, ExternalLink, Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { httpRequest } from "@/lib/api/http-client"
import { resolveApiUrl } from "@/lib/api/resolve-api-url"
import { showApiToast } from "@/lib/api/toast-api-error"
import { toast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type UserProfileResponse = {
  id: string
  email: string
  name: string
  avatarUrl?: string | null
  provider: "LOCAL" | "GOOGLE"
  sharedSlug?: string | null
  phone?: string | null
  whatsapp?: string | null
  secondaryEmail?: string | null
  linkedinUrl?: string | null
  websiteUrl?: string | null
  bio?: string | null
  themePreference?: string | null
}

type ProfileForm = {
  name: string
  sharedSlug: string
  phone: string
  whatsapp: string
  secondaryEmail: string
  linkedinUrl: string
  websiteUrl: string
  bio: string
  themePreference: string
}

const URL_RE = /^https?:\/\/.+/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SHARED_SLUG_RE = /^[a-z0-9-]{3,120}$/
const APP_BASE_URL = process.env.NEXT_PUBLIC_APP_BASE_URL || "http://localhost:3000"
const APP_BASE_URL_NORMALIZED = APP_BASE_URL.replace(/\/$/, "")

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const { setTheme, theme } = useTheme()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [profile, setProfile] = React.useState<UserProfileResponse | null>(null)
  const [form, setForm] = React.useState<ProfileForm>({
    name: "",
    sharedSlug: "",
    phone: "",
    whatsapp: "",
    secondaryEmail: "",
    linkedinUrl: "",
    websiteUrl: "",
    bio: "",
    themePreference: "system",
  })
  const [cropModalOpen, setCropModalOpen] = React.useState(false)
  const [imageSource, setImageSource] = React.useState<string | null>(null)
  const [crop, setCrop] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<Area | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false)
  const [removingAvatar, setRemovingAvatar] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    async function loadProfile() {
      if (status !== "authenticated" || !session?.backendAccessToken) {
        if (status !== "loading") setLoading(false)
        return
      }
      try {
        const response = await httpRequest<UserProfileResponse>("/api/v1/users/me", {
          token: session.backendAccessToken,
        })
        setProfile({
          ...response,
          avatarUrl: resolveApiUrl(response.avatarUrl),
        })
        setForm({
          name: response.name ?? "",
          sharedSlug: response.sharedSlug ?? "",
          phone: response.phone ?? "",
          whatsapp: response.whatsapp ?? "",
          secondaryEmail: response.secondaryEmail ?? "",
          linkedinUrl: response.linkedinUrl ?? "",
          websiteUrl: response.websiteUrl ?? "",
          bio: response.bio ?? "",
          themePreference: response.themePreference ?? theme ?? "system",
        })
      } catch (error) {
        showApiToast(error)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [session?.backendAccessToken, status, theme])

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.backendAccessToken) return

    const normalizedSlug = form.sharedSlug.trim().toLowerCase()
    const normalizedSecondaryEmail = form.secondaryEmail.trim()
    const normalizedLinkedin = form.linkedinUrl.trim()
    const normalizedWebsite = form.websiteUrl.trim()

    if (normalizedSlug && !SHARED_SLUG_RE.test(normalizedSlug)) {
      toast.warning("Link compartilhado invalido. Use letras minusculas, numeros e hifen (3 a 120).")
      return
    }
    if (normalizedSecondaryEmail && !EMAIL_RE.test(normalizedSecondaryEmail)) {
      toast.warning("Informe um email secundario valido.")
      return
    }
    if (normalizedLinkedin && !URL_RE.test(normalizedLinkedin)) {
      toast.warning("Informe um LinkedIn com URL valida (http/https).")
      return
    }
    if (normalizedWebsite && !URL_RE.test(normalizedWebsite)) {
      toast.warning("Informe um website com URL valida (http/https).")
      return
    }

    setSaving(true)
    try {
      const response = await httpRequest<UserProfileResponse>("/api/v1/users/me", {
        method: "PATCH",
        token: session.backendAccessToken,
        body: JSON.stringify({
          ...form,
          sharedSlug: normalizedSlug,
          secondaryEmail: normalizedSecondaryEmail,
          linkedinUrl: normalizedLinkedin,
          websiteUrl: normalizedWebsite,
        }),
      })
      setProfile(response)
      setTheme(form.themePreference)
      await update({ name: response.name })
      toast.success("Perfil atualizado com sucesso.")
    } catch (error) {
      showApiToast(error)
    } finally {
      setSaving(false)
    }
  }

  function handleSelectAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImageSource(reader.result as string)
      setCropModalOpen(true)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
      setCroppedAreaPixels(null)
    }
    reader.readAsDataURL(file)
  }

  async function handleRemoveAvatar() {
    if (!session?.backendAccessToken || !profile?.avatarUrl) return
    setRemovingAvatar(true)
    try {
      const response = await httpRequest<UserProfileResponse>("/api/v1/users/me/avatar", {
        method: "DELETE",
        token: session.backendAccessToken,
      })
      setProfile({
        ...response,
        avatarUrl: resolveApiUrl(response.avatarUrl),
      })
      await update({ image: null })
      toast.success("Avatar removido.")
    } catch (error) {
      showApiToast(error)
    } finally {
      setRemovingAvatar(false)
    }
  }

  async function handleUploadCroppedAvatar() {
    if (!imageSource || !croppedAreaPixels || !session?.backendAccessToken) return
    setUploadingAvatar(true)
    try {
      const blob = await getCroppedAvatarBlob(imageSource, croppedAreaPixels)
      const base64Data = await blobToBase64(blob)
      const response = await httpRequest<UserProfileResponse>("/api/v1/users/me/avatar", {
        method: "POST",
        token: session.backendAccessToken,
        body: JSON.stringify({
          base64Data,
          mimeType: blob.type || "image/webp",
          fileName: "avatar.webp",
        }),
      })
      const resolvedAvatarUrl = resolveApiUrl(response.avatarUrl)
      setProfile({
        ...response,
        avatarUrl: resolvedAvatarUrl,
      })
      await update({ image: resolvedAvatarUrl ? `${resolvedAvatarUrl}?t=${Date.now()}` : null })
      setCropModalOpen(false)
      setImageSource(null)
      toast.success("Avatar atualizado com sucesso.")
    } catch (error) {
      showApiToast(error)
    } finally {
      setUploadingAvatar(false)
    }
  }

  if (loading) {
    return <p className="text-muted-foreground text-sm">Carregando perfil...</p>
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Meu perfil</h1>
        <p className="text-muted-foreground text-sm">
          Gerencie seus dados, avatar, contatos e preferencias de tema.
        </p>
      </div>

      <section className="border-border/70 bg-card rounded-xl border p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <div className="relative shrink-0">
              {profile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt="Avatar do usuario"
                  className="size-20 rounded-full object-cover ring-2 ring-border/70"
                />
              ) : (
                <div className="bg-muted text-muted-foreground grid size-20 place-items-center rounded-full text-xl font-semibold ring-2 ring-border/70">
                  {(profile?.name || "U").slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                className="bg-background absolute -bottom-1 -right-1 inline-flex size-8 items-center justify-center rounded-full border border-border/70 shadow-sm transition hover:bg-muted"
                onClick={() => fileInputRef.current?.click()}
                title="Alterar avatar"
                disabled={uploadingAvatar || removingAvatar}
              >
                <Camera className="size-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleSelectAvatar}
              />
            </div>
            {profile?.avatarUrl ? (
              <button
                type="button"
                className="text-destructive/90 hover:text-destructive max-w-[12rem] text-center text-xs font-medium underline underline-offset-4 transition disabled:pointer-events-none disabled:opacity-50 sm:max-w-none sm:text-left"
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar || removingAvatar}
              >
                {removingAvatar ? (
                  <span className="inline-flex items-center justify-center gap-1.5 sm:justify-start">
                    <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
                    Removendo...
                  </span>
                ) : (
                  "Remover foto de perfil"
                )}
              </button>
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium md:text-[13px]">{profile?.name}</p>
            <p className="text-muted-foreground truncate text-[11px] md:text-xs">{profile?.email}</p>
            <p className="text-muted-foreground mt-1 text-xs">Provedor: {profile?.provider === "GOOGLE" ? "Google" : "Local"}</p>
          </div>
        </div>
      </section>

      <form className="space-y-4" onSubmit={handleSaveProfile}>
        <section className="border-border/70 bg-card grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-2 sm:p-6">
          <Field label="Nome" htmlFor="profile-name">
            <Input
              id="profile-name"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
          </Field>
          <Field label="Email principal" htmlFor="profile-email">
            <Input id="profile-email" value={profile?.email ?? ""} disabled />
          </Field>
          <Field label="Email secundario" htmlFor="profile-secondary-email">
            <Input
              id="profile-secondary-email"
              type="email"
              value={form.secondaryEmail}
              onChange={(event) => setForm((prev) => ({ ...prev, secondaryEmail: event.target.value }))}
            />
          </Field>
          <Field label="Link compartilhado" htmlFor="profile-shared-slug">
            <Input
              id="profile-shared-slug"
              placeholder="ex.: flavioh"
              value={form.sharedSlug}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, sharedSlug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <p className="text-muted-foreground text-xs">
              Link publico:
              {" "}
              {form.sharedSlug.trim() ? (
                <a
                  href={`${APP_BASE_URL_NORMALIZED}/${form.sharedSlug.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary inline-flex items-center gap-1 underline-offset-4 hover:underline"
                >
                  {APP_BASE_URL_NORMALIZED}/{form.sharedSlug.trim()}
                  <ExternalLink className="size-3" />
                </a>
              ) : (
                <span className="text-muted-foreground">defina um slug para gerar seu link.</span>
              )}
            </p>
          </div>
          <Field label="Telefone" htmlFor="profile-phone">
            <Input
              id="profile-phone"
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: formatPhone(event.target.value) }))}
            />
          </Field>
          <Field label="WhatsApp" htmlFor="profile-whatsapp">
            <Input
              id="profile-whatsapp"
              value={form.whatsapp}
              onChange={(event) => setForm((prev) => ({ ...prev, whatsapp: formatPhone(event.target.value) }))}
            />
          </Field>
          <Field label="LinkedIn" htmlFor="profile-linkedin">
            <Input
              id="profile-linkedin"
              placeholder="https://linkedin.com/in/..."
              value={form.linkedinUrl}
              onChange={(event) => setForm((prev) => ({ ...prev, linkedinUrl: event.target.value }))}
            />
          </Field>
          <Field label="Website" htmlFor="profile-website">
            <Input
              id="profile-website"
              placeholder="https://..."
              value={form.websiteUrl}
              onChange={(event) => setForm((prev) => ({ ...prev, websiteUrl: event.target.value }))}
            />
          </Field>
          <Field label="Tema" htmlFor="profile-theme">
            <div className="relative">
              <select
                id="profile-theme"
                className="border-input bg-background h-10 w-full appearance-none rounded-md border py-2 pl-3 pr-10 text-sm"
                value={form.themePreference}
                onChange={(event) => setForm((prev) => ({ ...prev, themePreference: event.target.value }))}
              >
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
                <option value="system">Sistema</option>
              </select>
              <ChevronDown
                className="text-muted-foreground pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2"
                aria-hidden
              />
            </div>
          </Field>
          <Field label="Bio" htmlFor="profile-bio" className="sm:col-span-2">
            <textarea
              id="profile-bio"
              className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
              value={form.bio}
              onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
            />
          </Field>
        </section>

        <div className="flex justify-end">
          <Button type="submit" className="gap-2" disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saving ? "Salvando..." : "Salvar perfil"}
          </Button>
        </div>
      </form>

      <Dialog open={cropModalOpen} onOpenChange={setCropModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajustar avatar</DialogTitle>
            <DialogDescription>
              Recorte, ajuste o zoom e salve sua foto em moldura redonda.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative h-72 w-full overflow-hidden rounded-lg bg-muted/40">
              {imageSource ? (
                <Cropper
                  image={imageSource}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)}
                />
              ) : null}
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Zoom</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="w-full"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCropModalOpen(false)} disabled={uploadingAvatar}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleUploadCroppedAvatar} disabled={uploadingAvatar}>
              {uploadingAvatar ? "Enviando..." : "Salvar avatar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

async function getCroppedAvatarBlob(imageSrc: string, crop: Area): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context indisponivel")

  canvas.width = 512
  canvas.height = 512

  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    canvas.width,
    canvas.height
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Falha ao gerar avatar"))
        return
      }
      resolve(blob)
    }, "image/webp", 0.92)
  })
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", (error) => reject(error))
    image.setAttribute("crossOrigin", "anonymous")
    image.src = url
  })
}

async function blobToBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)
  let binary = ""
  for (let index = 0; index < bytes.byteLength; index += 1) {
    binary += String.fromCharCode(bytes[index])
  }
  return btoa(binary)
}

function formatPhone(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, "").slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}
