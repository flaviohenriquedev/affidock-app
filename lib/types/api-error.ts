export type ApiErrorSeverity = "ERROR" | "WARNING" | "INFO"

export interface ApiErrorPayload {
  code: string
  message: string
  severity: ApiErrorSeverity
  details?: string[]
  timestamp?: string
}
