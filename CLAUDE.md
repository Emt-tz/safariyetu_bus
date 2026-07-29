# CLAUDE.md

## Design Context

This project has captured design context for the `/impeccable` skill. **Read these before changing any UI.**

- **[PRODUCT.md](PRODUCT.md)** — strategic context. Register: **`brand`** (marketing landing page; booking is delegated to the embedded Safari Yetu / SafariPlus SDK). Users: Tanzanian intercity travelers on mid-range mobile. Emotional goal: modern & premium. Personality: **trusted, modern, Tanzanian**.
- **[DESIGN.md](DESIGN.md)** — visual system. North Star: **"Premium Made Plain."** Navy `#003366` + gold `#FFCC00` on cool near-white `#f4f6f9`; Playfair Display (display/headline) + Inter (UI); two radii only — **8px** buttons/inputs, **16px** cards.

**Core guardrails:** gold ≤10% of any screen (single CTA + focus ring); left-aligned hero; WCAG AA tuned for low-end mobile; mobile-first, low-bandwidth-real; no cheap/cluttered budget-travel look and no generic AI/SaaS template. Full do's and don'ts live in DESIGN.md.

The single source file is [index.html](index.html) (static HTML + Tailwind CDN + Lucide icons).
