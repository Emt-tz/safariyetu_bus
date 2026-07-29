---
name: Mtera Coach
description: Trusted, modern, Tanzanian intercity coach booking — premium made plain.
colors:
  gov-blue: "#003366"
  gov-blue-dark: "#001f3f"
  gov-gold: "#FFCC00"
  gov-gold-dark: "#d4a800"
  gov-gray: "#f4f6f9"
  ink: "#1a1a1a"
  slate-600: "#475569"
  slate-300: "#cbd5e1"
  slate-200: "#e2e8f0"
  white: "#ffffff"
typography:
  display:
    fontFamily: "\"Playfair Display\", Georgia, serif"
    fontSize: "clamp(3rem, 6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "normal"
  headline:
    fontFamily: "\"Playfair Display\", Georgia, serif"
    fontSize: "clamp(1.875rem, 4vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "normal"
  title:
    fontFamily: "Inter, -apple-system, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, -apple-system, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, -apple-system, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.2em"
rounded:
  btn: "8px"
  card: "16px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.gov-blue}"
    textColor: "{colors.white}"
    rounded: "{rounded.btn}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.gov-blue-dark}"
    textColor: "{colors.white}"
  button-gold:
    backgroundColor: "{colors.gov-gold}"
    textColor: "{colors.gov-blue}"
    rounded: "{rounded.btn}"
    padding: "12px 24px"
  button-gold-hover:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gov-blue}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.btn}"
    padding: "12px 12px 12px 40px"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
---

# Design System: Mtera Coach

## 1. Overview

**Creative North Star: "Premium Made Plain"**

Mtera Coach is a Tanzanian intercity coach operator, and its site is a marketing surface whose only real job is to earn trust fast and hand the traveler to the booking dialog. The system treats *premium as restraint*: the luxury signal is whitespace, a disciplined type system, and consistent geometry — never ornament, badges, or effects. Navy carries institutional authority; gold is the single confident accent that marks the one action that matters. Everything else gets out of the way.

The audience is a Tanzanian traveler on a mid-range Android phone, often on slow data, deciding in seconds whether this operator is legitimate. So the system is mobile-first and low-bandwidth-real: fast paint, legible tap targets, high contrast, and a design that reads as *current and cared-for* rather than cheap or improvised. The serif display face (Playfair Display) does the "modern premium" work; Inter does the honest, legible UI work. The two never compete because they sit on opposite sides of a serif/sans contrast axis.

This system explicitly rejects the **cheap/cluttered budget-travel look** (promo banners, blinking discounts, dense unspaced text, mismatched stock) and the **generic AI/SaaS template** (purple gradients, dead-centered heroes, endless identical icon-card grids, an uppercase eyebrow over every section). The "Mfumo Rasmi" (official system) framing is intentional — it should read as *a real company's official booking system*, never as an impersonation of a government portal.

**Key Characteristics:**
- Navy + gold, used with discipline — gold ≤10% of any screen
- Serif display (Playfair) over sans UI (Inter); no third voice
- Two radii only: 8px for anything you tap, 16px for anything that contains
- Left-aligned hero, never centered
- Whitespace and rhythm carry "premium"; effects are earned, not default
- Mobile-first, WCAG AA, low-bandwidth-real

## 2. Colors

A restrained navy-and-gold identity on cool near-white surfaces: authority, one confident accent, and generous neutral space.

### Primary
- **Coach Navy** (`#003366`): The identity color. Carries the header/nav, primary buttons, headings, route codes, and every trust-bearing surface. It is the "premium made plain" anchor — deep, calm, institutional.
- **Deep Navy** (`#001f3f`): The darker step. Top bar, footer, hero gradient base, and the pressed/hover state of primary buttons.

### Secondary
- **Confidence Gold** (`#FFCC00`): The single accent. Reserved for the primary call-to-action ("Kata Tiketi"), the focus ring, key iconography, and thin structural accents (border under nav, route connectors). Its scarcity is the point.
- **Gold Deep** (`#d4a800`): The accessible-text and hover partner for gold — used when gold must sit as text or on a light surface where pure `#FFCC00` would fail contrast.

### Neutral
- **Cool Mist** (`#f4f6f9`): The body background. A true cool near-white (not warm cream), so the navy reads crisp and the page feels clean rather than cozy.
- **Ink** (`#1a1a1a`): Primary body and heading text on light surfaces.
- **Slate 600** (`#475569`): Secondary/supporting text and the select-chevron. The muted end of the ramp — never lighter than this for readable copy.
- **Slate 300 / 200** (`#cbd5e1` / `#e2e8f0`): Borders, dividers, and input strokes.
- **White** (`#ffffff`): Card and form surfaces, the figure against the Cool Mist ground.

### Named Rules
**The One-Gold Rule.** Gold marks the single most important action in view and nothing else. If two golds compete on a screen, one of them is wrong. Gold as large text or on white must step to **Gold Deep** (`#d4a800`) to hold ≥4.5:1 — pure `#FFCC00` is a fill and an accent, never body text.

**The Cool-Ground Rule.** The body is cool near-white (`#f4f6f9`), never a warm cream/sand/beige. Warmth, if any, comes from imagery — never from the background.

## 3. Typography

**Display Font:** Playfair Display (with Georgia, serif fallback)
**Body Font:** Inter (with -apple-system, Arial fallback)

**Character:** A high-contrast serif/sans pairing. Playfair Display's modern, high-stroke-contrast serif delivers the "premium" register on headlines; Inter's neutral humanist sans keeps every UI surface plainly legible. They pair on a true contrast axis (serif vs. sans), so the hierarchy is unmistakable and they never blur into each other.

### Hierarchy
- **Display** (Playfair 800, `clamp(3rem, 6vw, 4.5rem)`, line-height 1.05): The hero headline only. One per page. Left-aligned. `text-wrap: balance`.
- **Headline** (Playfair 700, `clamp(1.875rem, 4vw, 2.25rem)`, line-height 1.1): Section titles ("Ruti Zetu", "Kuhusu Mtera Coach", "Wasiliana Nasi").
- **Title** (Inter 700, `1.125rem`, line-height 1.3): Card and component headings — route names, pick-up cities, service headings. Sans on purpose: these are UI, not display.
- **Body** (Inter 500, `1rem`, line-height 1.6): Paragraphs and supporting copy. Cap prose at 65–75ch; use `text-wrap: pretty`.
- **Label** (Inter 700, `0.75rem`, letter-spacing 0.2em, UPPERCASE): Small section kickers ("RUTI ZETU"), form labels, and metadata. Used deliberately, not as an eyebrow over every section.

### Named Rules
**The Two-Voice Rule.** Exactly two families: Playfair for display/headline, Inter for everything else. Never introduce a third face, and never set body copy in Playfair or a hero in Inter.

**The Serif-Is-For-Show Rule.** Playfair appears only where the job is impression (hero, section titles, route codes). The moment text is functional — a button, a label, a field, a card heading — it is Inter.

## 4. Elevation

Flat by default, with soft ambient lift as a *response to state*. Surfaces rest on the page with a hairline border and a barely-there shadow; depth increases only on hover to signal interactivity. There is no heavy drop-shadow vocabulary — the premium read comes from crisp edges and whitespace, not from stacked shadows. Glass (backdrop-blur) is used sparingly and purposefully on exactly two surfaces: the sticky nav and the booking card that overlaps the hero.

### Shadow Vocabulary
- **Card (rest)** (`box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -12px rgba(0,51,102,0.18)`): The default card resting state — a navy-tinted, diffuse lift that barely registers.
- **Lift (hover / floating)** (`box-shadow: 0 12px 32px -12px rgba(0,51,102,0.35)`): The hover response for cards and the resting elevation for floating elements (nav, primary CTAs). Pairs with a 1px translate-up.

### Named Rules
**The Flat-Until-Touched Rule.** Cards are flat with a hairline border at rest. Shadow and a −1px lift appear only on hover. A page of pre-shadowed cards reads as 2014; a page that lifts under the cursor reads as alive.

**The Two-Glass Rule.** Backdrop-blur is permitted on exactly two surfaces — the sticky nav and the hero-overlapping booking card — because both sit over moving content. Anywhere else, glass is decoration and is forbidden.

## 5. Components

### Buttons
- **Shape:** 8px radius (`rounded.btn`) on every button, always.
- **Primary:** Coach Navy (`#003366`) fill, white text, `12px 24px` padding. The workhorse action (search, quick-book, submit).
- **Gold CTA:** Confidence Gold (`#FFCC00`) fill, navy text. The single hero/nav call-to-action — "Kata Tiketi", "Wasiliana Nasi".
- **Ghost:** Transparent with `border` on white (`rgba(255,255,255,0.25)`) over dark imagery, e.g. the hero's "Angalia Ruti Zetu".
- **Hover / Focus / Active:** Primary darkens to Deep Navy (`#001f3f`); Gold lightens to white. All buttons press with `active:scale-95`. Focus is a 3px Confidence Gold outline with 2px offset — same ring system-wide.

### Cards / Containers
- **Corner Style:** 16px radius (`rounded.card`) — the container radius, never 8px.
- **Background:** White on the Cool Mist ground; a subtle navy dot-grid (`radial-gradient`) behind route cards.
- **Shadow Strategy:** Card-at-rest → Lift-on-hover (see Elevation), paired with a −1px translate.
- **Border:** Hairline `#e2e8f0` (slate-200).
- **Internal Padding:** 20–24px. Never nest a card inside a card.

### Inputs / Fields
- **Style:** White fill, 1px slate-300 (`#cbd5e1`) stroke, 8px radius, with a leading navy icon inset at `left: 12px` (`pointer-events: none`).
- **Focus:** Border shifts to Coach Navy and a 2px navy ring (`ring-govBlue/20`) appears — a calm, non-glowing focus.
- **Labels:** Inter 700, 0.75rem, uppercase, slate-600, above the field.

### Navigation
- **Style:** Sticky glass header — Coach Navy at 85% with `backdrop-blur-md` and a hairline white border, over a `#001f3f` top utility bar.
- **Typography:** Inter 600, white at 90% opacity.
- **States:** Links get a subtle `bg-white/10` pill on hover and an 8px-radius hover target; the gold CTA sits at the end. Focus shows the gold ring.
- **Mobile:** Below `lg`, links collapse into a hamburger that toggles a full-width navy dropdown; the icon swaps menu↔X with `aria-expanded`, and the menu auto-closes on link tap.

### Signature: Route Card
A dot-grid tile with a translucent white wash. Origin/destination as three-letter navy codes in Playfair (DAR · DOM), joined by a gold dashed connector with a centered bus glyph. A full-width navy "Kata Tiketi" button at the base pre-fills the booking form and jumps to it. This is the system's most distinctive object — the "timetable made premium."

## 6. Do's and Don'ts

### Do:
- **Do** keep gold to ≤10% of any screen and reserve it for the single most important action ("Kata Tiketi") plus the focus ring.
- **Do** step gold to **Gold Deep** (`#d4a800`) whenever it's text or sits on white — pure `#FFCC00` never carries body text.
- **Do** use exactly two radii: 8px for anything tappable, 16px for anything that contains.
- **Do** set headlines in Playfair, everything functional in Inter — and keep the hero **left-aligned**.
- **Do** design mobile-first: real tap targets, a working hamburger, lazy images, fast paint on slow data.
- **Do** hold WCAG AA — body ≥4.5:1, large text ≥3:1 — and give every interactive element the 3px gold `:focus-visible` ring, plus `prefers-reduced-motion` fallbacks for any motion.
- **Do** let cards rest flat with a hairline border and lift only on hover.

### Don't:
- **Don't** ship the cheap/cluttered budget-travel look — no promo banners, blinking discounts, dense unspaced text, or mismatched stock imagery. Whitespace is the premium signal.
- **Don't** drift into the generic AI/SaaS template: no purple gradients, no dead-centered hero, no endless identical icon-card grids, and no uppercase eyebrow over *every* section.
- **Don't** use a warm cream/sand/beige body background — the ground is Cool Mist (`#f4f6f9`), and warmth comes only from imagery.
- **Don't** use gradient text, side-stripe (`border-left`) accents, or decorative glassmorphism; glass is allowed only on the nav and the hero-overlapping booking card.
- **Don't** introduce a third font family, set body copy in Playfair, or a hero in Inter.
- **Don't** nest a card inside a card, or pre-shadow cards at rest.
- **Don't** let the interface read as an impersonation of a government portal — it is a real company's official booking system, not a state site.
