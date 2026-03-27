import { ApiClientError } from "@/lib/api/api-client-error"
import type { ApiErrorPayload } from "@/lib/types/api-error"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_AFFIDOCK_API_BASE_URL ||
  process.env.AFFIDOCK_API_BASE_URL ||
  "http://localhost:8081"

type RequestOptions = RequestInit & {
  token?: string
}

export async function httpRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
  })

  if (!response.ok) {
    const payload = await parseApiError(response)
    throw new ApiClientError(payload, response.status)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

async function parseApiError(response: Response): Promise<ApiErrorPayload> {
  try {
    const data = (await response.json()) as ApiErrorPayload
    return {
      code: data.code || "common.internal.error",
      message: data.message || "Erro inesperado.",
      severity: data.severity || "ERROR",
      details: data.details || [],
      timestamp: data.timestamp,
    }
  } catch {
    return {
      code: "common.internal.error",
      message: "Erro inesperado.",
      severity: "ERROR",
      details: [],
    }
  }
}
