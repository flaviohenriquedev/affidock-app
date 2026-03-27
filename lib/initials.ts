/** Two-letter initials similar to Google account avatars (first + last word, or first two chars). */
export function googleStyleInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) {
    const w = parts[0]!
    return w.slice(0, Math.min(2, w.length)).toUpperCase()
  }
  return (parts[0]![0] + parts[parts.length - 1]![0]).toUpperCase()
}
