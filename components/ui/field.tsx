import * as React from "react"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FieldProps = React.ComponentProps<"div"> & {
  label: React.ReactNode
  htmlFor: string
  labelTrailing?: React.ReactNode
}

export function Field({ label, htmlFor, labelTrailing, className, children, ...props }: FieldProps) {
  return (
    <div className={cn("space-y-2", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={htmlFor}>
          {label}
        </Label>
        {labelTrailing}
      </div>
      {children}
    </div>
  )
}
