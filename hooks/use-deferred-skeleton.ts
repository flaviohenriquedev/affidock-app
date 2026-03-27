import * as React from "react"

/**
 * Delays showing skeleton UI so fast loads avoid a visible flash.
 */
export function useDeferredSkeleton(isLoading: boolean, delayMs = 140): boolean {
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    if (!isLoading) {
      setVisible(false)
      return
    }
    const id = window.setTimeout(() => setVisible(true), delayMs)
    return () => window.clearTimeout(id)
  }, [isLoading, delayMs])

  return isLoading && visible
}
