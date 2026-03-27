"use client"

import { Toaster as SonnerToaster } from "sonner"

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      closeButton
      duration={3200}
      richColors
      toastOptions={{
        classNames: {
          toast: "border-border/70",
          title: "text-sm font-medium",
          description: "text-xs text-muted-foreground",
        },
      }}
    />
  )
}
