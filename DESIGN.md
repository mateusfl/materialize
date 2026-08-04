---
name: Materialize
description: Editor web de materiais didáticos — bancada Operate com páginas A4 e boxes semânticos
colors:
  primary: "oklch(0.553 0.195 38.402)"
  primary-foreground: "oklch(0.98 0.016 73.684)"
  secondary: "oklch(0.967 0.001 286.375)"
  secondary-foreground: "oklch(0.21 0.006 285.885)"
  muted: "oklch(0.97 0 0)"
  muted-foreground: "oklch(0.556 0 0)"
  background: "oklch(1 0 0)"
  foreground: "oklch(0.145 0 0)"
  border: "oklch(0.922 0 0)"
  destructive: "oklch(0.577 0.245 27.325)"
  sidebar: "oklch(0.985 0 0)"
  canvas: "#f5f5f5"
  page-paper: "#ffffff"
  overflow-amber: "rgb(251 191 36)"
  selection-sky: "oklch(0.9 0.04 230 / 0.4)"
typography:
  body:
    fontFamily: "Roboto Variable, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  label:
    fontFamily: "Roboto Variable, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.4
  page-body:
    fontFamily: "Roboto Variable, sans-serif"
    fontSize: "var(--page-type-body-size)"
    fontWeight: "var(--page-type-body-weight)"
  page-h1:
    fontFamily: "Roboto Variable, sans-serif"
    fontSize: "var(--page-type-h1-size)"
    fontWeight: "var(--page-type-h1-weight)"
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.625rem"
  page: "0.125rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.625rem"
    height: "2.25rem"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "oklch(0.553 0.195 38.402 / 0.8)"
    textColor: "{colors.primary-foreground}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.625rem"
    height: "2.25rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
  input-default:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.625rem"
    height: "2.25rem"
  page-shell:
    backgroundColor: "{colors.page-paper}"
    rounded: "{rounded.page}"
    width: "675px"
---

# Design System: Materialize

## Overview

**Creative North Star: "A Bancada Pedagógica"**

Materialize is an Operate surface: the chrome is a workbench, the A4 page is the workpiece. shadcn-svelte (preset Vega) supplies restrained controls—Roboto for UI body, Inter for compact headings—while the document canvas uses neutral stone paper metaphors so teachers stay inside the material, not the tool chrome.

Personality is precise and quiet. Accent color is scarce in the app shell and deliberate on the page (callout styles, overflow amber, selection sky). Depth is mostly tonal: flat panels, hairline borders, and one structural lift reserved for the printed page object.

**Key Characteristics:**
- Workbench chrome recedes; the A4 page is the hero object
- Warm clay primary used as action signal, not wallpaper
- Flat UI elevation; page shell carries the only structural shadow
- Semantic pedagogical blocks (callouts, activity, figure) over decorative cards
- Stone/neutral document typography inside the page; Inter only for chrome titles

## Colors

A cool-neutral Vega base with a single warm clay accent. Document surfaces stay paper-white/stone; pedagogical meaning may tint blocks, but the app shell stays nearly monochrome.

### Primary
- **Barro Didático** (`oklch(0.553 0.195 38.402)`): Primary actions, sidebar emphasis, links. Same value doubles as `--accent`. Keep rare in chrome (≤~10% of a viewport).

### Secondary
- **Lavanda Neutra** (`oklch(0.967 0.001 286.375)`): Quiet secondary fills behind controls; never compete with Barro Didático.

### Neutral
- **Papel Absoluto** (`oklch(1 0 0)` / `#ffffff`): App surfaces (`--background`, `--card`) and page paper fill.
- **Tinta Quase Preta** (`oklch(0.145 0 0)`): Primary text (`--foreground`).
- **Cinza de Bancada** (`#f5f5f5` / `neutral-100`): Editor canvas and inset behind stacked pages.
- **Névoa Muted** (`oklch(0.97 0 0)` / `oklch(0.556 0 0)`): Hover washes and secondary labels.
- **Filete** (`oklch(0.922 0 0)`): Borders, inputs, separators.
- **Sidebar Papel** (`oklch(0.985 0 0)`): Left tool rail.

### Signal (document feedback)
- **Âmbar de Overflow** (`rgb(251 191 36)`): Page overflow underline / block outline—warning, not brand.
- **Céu de Seleção** (sky wash ~40%): ProseMirror selection highlight behind blocks.

### Named Rules
**The One Clay Rule.** Barro Didático appears for commitment (primary button, key toggle, brand wordmark accent). Decorative orange washes on chrome are out of system.

**The Paper/Chrome Split.** Color that teaches (callout variants, overflow amber) lives on the page. The workbench stays neutral stone/Vega.

## Typography

**Display Font:** none committed (no marketing display face in-product)
**Body Font:** Roboto Variable (`--font-sans`)
**Heading Font:** Inter Variable (`--font-heading`) — chrome titles only
**Label/Mono Font:** Roboto at 11px for chrome hints; mono 11px for JSON inspector

**Character:** Utilitarian dual sans: Roboto for reading and controls, Inter for compact product labels. Inside the page, type scale is driven by page chrome CSS variables (`--page-type-*`), not the app type ramp.

### Hierarchy
- **Title** (Inter, 600, 0.875rem, tracking-tight): Product name / section headers in chrome.
- **Body** (Roboto, 400, 0.875rem): Buttons, menus, sidebar copy.
- **Label** (Roboto, 400, 0.6875rem / 11px): Helper lines under the wordmark, overflow hints.
- **Page H1–H4 / Body** (Roboto via page vars, stone-900/800): Document hierarchy; spacing from ProseMirror rules (`mt-6`…`mt-3`).

### Named Rules
**The Page Owns Scale.** Do not hard-code rem sizes on in-page headings; use `--page-type-*` so diagramação stays authoritative.

## Layout

Operate split: left sidebar (`16rem`, icon rail `3rem`), sticky top chrome (`backdrop-blur`, `border-b`), scrollable canvas on `neutral-100`. Pages stack vertically with `mb-6`, centered, preview width ≈ `675px` (A4 794px × 0.85) plus a `44px` action rail.

Inside the page: CSS A4 proportions (210×297 mm reference), mancha columns with `--page-column-gap` (default 8 mm), aside ratios `1-2` / `1-3`. Density is medium-tight in chrome (py-2 toolbars, h-9 controls) and editorial on the page.

Responsive: sidebar collapses to icon/mobile sheet (shadcn Sidebar); canvas remains the focus—no marketing breakpoints.

### Named Rules
**The Workpiece Rule.** New UI must not steal horizontal priority from the A4 stack. Panels dock to edges; the page stays centered.

## Elevation & Depth

Hybrid with a bias to flat: chrome uses borders, muted washes, and rare `shadow-xs` / `shadow-sm`. The page shell is the elevated object (`0 8px 30px rgb(0 0 0 / 0.12)` + `ring-1 ring-stone-300`). Floating toolbars (bubble/freeform) may use `shadow-md` + translucent white.

### Shadow Vocabulary
- **Page structural** (`box-shadow: 0 8px 30px rgb(0 0 0 / 0.12)`): `.page-shell` only.
- **Chrome whisper** (`shadow-sm` / `shadow-xs`): Sticky header, outline buttons, inputs.
- **Transient float** (`shadow-md`): Menus, freeform text toolbar, dropdowns (plus Vega translucent popover blur).

### Named Rules
**The Flat Workbench Rule.** App chrome stays flat at rest. Lift is for the paper object or momentary floating UI—not for cards decorating the canvas.

## Shapes

Base radius token `--radius: 0.625rem` (10px). Controls use `rounded-md` (~8px via `--radius-md`). Page shell is nearly sharp (`rounded-sm` / 2px) so it reads as paper, not a widget. Callout/block style catalog may use `rounded-none` → `rounded-full` as author choice—those are content styles, not chrome language.

Borders are 1px filete; focus uses `ring-3` with `--ring`. Overflow feedback uses 2px amber outline, not filled banners.

### Named Rules
**The Paper Corner Rule.** Soften chrome; keep the page nearly squared. Do not apply `rounded-xl` to `.page-shell`.

## Components

### Buttons
Refined and restrained Vega buttons.
- **Shape:** Medium radius (`rounded-md`, ~8px); height 36px default / 32px sm
- **Primary:** Barro Didático fill + primary-foreground; hover at 80% opacity
- **Outline:** Background + border + `shadow-xs`; muted hover
- **Ghost / Secondary / Destructive / Link:** Standard Vega variants—destructive is soft tint + text, not solid alarm blocks in chrome
- **Focus:** `ring-3` ring/50; invalid → destructive ring

### Inputs / Fields
- **Style:** Transparent/light fill, `border-input`, `shadow-xs`, h-9, `rounded-md`
- **Focus:** Border → ring, `ring-3`
- **Error:** Destructive border + ring

### Navigation / Sidebar
- **Style:** `--sidebar` paper rail, 16rem; floating variant may add `shadow-sm` + ring
- **Active:** muted/sidebar-accent washes; primary reserved for strong emphasis (`sidebar-primary`)
- **Mobile:** Sheet/drawer pattern from shadcn Sidebar

### Cards / Containers
Cards are not the layout metaphor. Prefer bare sections, separators, and the page shell. When a card appears (dialogs, sheets), use white/`--card` + border, not heavy elevation.

### Signature — Page Shell
- White paper, slight `rounded-sm`, stone ring, structural shadow
- Header/footer chrome text via `--page-type-header/footer-*`
- Overflow: inset amber underline on `.page-body` + hint

### Signature — Pedagogical Callout
- Semantic `aside` with uppercase bold label (variant labels: Objetivos, Conceituação, Glossário, Atenção, Dica)
- Author-controlled `className` from block-style catalog (stone/indigo/green/amber/rose washes)—meaning lives in variant + styles, not in chrome chrome color

### Signature — Block Selection
- Soft sky wash behind selected node (`-inset-1 rounded-md`), not a loud outline (except overflow amber)

## Do's and Don'ts

### Do:
- **Do** treat the A4 stack as the visual hero of every Operate screen.
- **Do** keep Barro Didático for primary commitment actions.
- **Do** put pedagogical color on document blocks (callouts, overflow), not on the canvas background.
- **Do** use Inter only for compact chrome titles; Roboto everywhere else in UI.
- **Do** prefer borders and muted fills over new shadow tiers in chrome.

### Don't:
- **Don't** wrap the canvas in dashboard card grids or marketing hero layouts.
- **Don't** repaint the workbench with purple/indigo gradients or glow aesthetics—Vega clay + stone is the incumbent.
- **Don't** soft-round the page shell to match buttons.
- **Don't** invent display serifs or decorative type for the editor chrome.
- **Don't** fabricate PNLD-faithful print chrome; MVP paper is A4 preview, not editorial proof.
