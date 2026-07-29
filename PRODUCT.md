# Product

## Register

brand

## Users

Primarily **everyday Tanzanian intercity travelers booking on a phone**, often on mid- to low-end Android devices and slower or metered mobile networks. They arrive from a WhatsApp link, a search, or word of mouth, usually with a specific trip in mind (e.g. Dar es Salaam → Dodoma) and a decision to make quickly: *is this operator trustworthy, and can I get a ticket without friction?* The interface is in Swahili because that is the language of the audience. The actual seat selection and payment are handled by the embedded **Safari Yetu (SafariPlus) SDK**; the site's job is to earn the click that opens it.

## Product Purpose

A marketing + booking-entry landing page for **Mtera Coach**, a Tanzanian intercity bus operator. It exists to (1) establish that Mtera is a legitimate, modern, safe operator worth trusting with a journey, and (2) funnel visitors into the Safari Yetu booking dialog with the route, date, and passenger count pre-filled. Success = a mobile visitor lands, trusts the brand within seconds, and reaches the booking dialog with minimal taps. Secondary goals: communicate routes, pick-up points, and fleet quality; provide a real contact path.

## Brand Personality

**Trusted, modern, Tanzanian.** Dependable and locally rooted, but unmistakably contemporary and digital-first — not a budget operator, not a sterile corporate one. Voice is confident and reassuring without shouting; Swahili copy should feel natural and warm, never machine-translated. The emotional target is **modern & premium**: the visitor should feel they've found a polished, current operator, while still sensing local pride and reliability. Navy + gold carries authority; the craft (type, spacing, motion) carries the "premium."

## Anti-references

- **Cheap / cluttered budget-travel sites** — the primary thing to avoid: pages crammed with promo banners, blinking discounts, dense unspaced text, and mismatched stock imagery. Restraint and whitespace are what signal "premium" for this audience.
- **Generic AI/SaaS template** — purple gradients, dead-centered heroes, endless identical icon-card grids, per-section uppercase eyebrows. The design must not read as "AI made this."
- Note: the "Mfumo Rasmi" (official system) framing is intentional and acceptable to the owner, but it should read as *a legitimate company's official booking system*, not as an impersonation of a government portal.

## Design Principles

1. **Trust is earned in the first viewport.** On a phone, the hero + first proof (real fleet, clear routes, legitimate contact) must do the trust work before any scroll. Legitimacy signals over decoration.
2. **The shortest path to the booking dialog wins.** Every screen keeps "Kata Tiketi" one obvious tap away; route cards pre-fill and jump to the form. Never make the traveler hunt.
3. **Premium is restraint, not ornament.** Whitespace, a tight type system (Playfair display + Inter UI), consistent 8px/16px radii, and purposeful motion — not more color, badges, or effects. When in doubt, remove.
4. **Mobile-first, low-bandwidth-real.** Design for a mid-range Android on a slow connection first: fast paint, lazy images, legible tap targets, working mobile nav. The desktop layout is the enhancement, not the baseline.
5. **Swahili as a first-class voice.** Copy is written *in* Swahili for the audience, not translated at it — warm, plain, and specific to Tanzanian intercity travel.

## Accessibility & Inclusion

Target **WCAG 2.1 AA, tuned for low-end mobile.** Body text ≥4.5:1 and large text ≥3:1 against their backgrounds (watch gold-on-white and muted grays); visible, consistent `:focus-visible` states on every interactive element (currently a gold ring); full keyboard operability including the mobile menu; `prefers-reduced-motion` alternatives for any added motion. Performance is an accessibility concern here: keep the page fast and light on cheap phones and metered data. Content is Swahili with `lang="sw"` set.
