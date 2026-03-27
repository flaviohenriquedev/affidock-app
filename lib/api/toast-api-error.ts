"use client"

import { toast } from "@/hooks/use-toast"
import { ApiClientError } from "@/lib/api/api-client-error"

export function showApiToast(error: unknown) {
  if (error instanceof ApiClientError) {
    const details = error.payload.details?.length ? ` ${error.payload.details.join(" | ")}` : ""
    if (error.payload.severity === "WARNING") {
      toast.warning(`${error.payload.message}${details}`)
      return
    }
    if (error.payload.severity === "INFO") {
      toast.message(`${error.payload.message}${details}`)
      return
    }
    toast.error(`${error.payload.message}${details}`)
    return
  }

  toast.error("Nao foi possivel concluir a operacao.")
}
