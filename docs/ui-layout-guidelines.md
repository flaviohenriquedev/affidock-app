# Affidock UI Layout Guidelines

## Visual direction
- Minimalist interface, low visual noise, and thin borders only where needed.
- Mobile-first layouts as default, with progressive enhancement for large screens.
- Soft typography and spacing rhythm focused on readability.

## Theme tokens
- Main tokens live in `app/globals.css` and follow the shadcn variable model.
- Dark scheme is the canonical palette for the product (`.dark` block).
- Light scheme keeps the same structure and changes mostly base tones (`:root` block).

## Auth layout pattern
- File: `app/sign-in/page.tsx`.
- Mobile: single centered login block.
- Desktop: two-column split:
  - Left column (hero): brand, slogan, subtle animated bubbles, soft grid.
  - Right column: clean login action without card borders.

## Reusable auth styles
- `auth-hero-surface`: gradient + glow background for hero surfaces.
- `auth-hero-grid`: subtle grid overlay for modern visual texture.
- `auth-bubble` and `auth-bubble-delayed`: floating blurred accents.

## Brand usage on login
- Product name in lowercase: `affidock`.
- Weight contrast:
  - `affi`: regular
  - `dock`: semibold

## Next steps for consistency
- Reuse the same split pattern for onboarding and settings entry pages.
- Keep action areas border-light and avoid heavy card containers.
- Prefer token-driven colors (`bg-background`, `text-foreground`, etc.) over hardcoded values.

