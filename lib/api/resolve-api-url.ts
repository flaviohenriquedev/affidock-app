const API_BASE_URL =
  process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ||
  process.env.AFFIDOCK_API_BASE_URL ||
  "http://localhost:8081"

const API_BASE_URL_NORMALIZED = API_BASE_URL.replace(/\/$/, "")

export function resolveApiUrl(url?: string | null): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith("/")) return `${API_BASE_URL_NORMALIZED}${url}`
  return `${API_BASE_URL_NORMALIZED}/${url}`
}
