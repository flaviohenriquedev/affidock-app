import type { ApiErrorPayload } from "@/lib/types/api-error"

export class ApiClientError extends Error {
  readonly payload: ApiErrorPayload
  readonly status: number

  constructor(payload: ApiErrorPayload, status: number) {
    super(payload.message)
    this.payload = payload
    this.status = status
  }
}
