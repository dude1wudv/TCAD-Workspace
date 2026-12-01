# xjtu.shop Visual Design System (`DESIGN.md`)

Authoritative design specification for all 5 public pages of `xjtu-shop-site`:
- `www.xjtu.shop` (`portal.html`)
- `tcad.xjtu.shop/` (`index.html`)
- `tcad.xjtu.shop/workflow/` (`workflow/index.html`)
- `tcad.xjtu.shop/docs/` (`docs/index.html`)
- `status.xjtu.shop/` (`status.html`)

---

## 1. Visual Identity & Aesthetic Principles

**Direction**: **Warm Editorial Research Lab** — combining the quiet archival publication craft of *Anthropic Research / Docs* with the spacious modern scientific rigor of *Google DeepMind Research*.

### Core Rules
1. **Paper & Ink Hierarchy**: Light mode is the primary crafted canvas (`#FAF9F5` warm alabaster paper, `#FFFFFF` pure elevated surfaces, `#F3F1EA` warm stone recesses, `#141413` deep charcoal ink).
2. **Pure Warm Charcoal Dark Mode**: Dark mode uses pure warm charcoal (`#141413` canvas, `#1C1B19` elevated surface, `#23221F` recessed track, `#F5F3EE` warm off-white ink). Blue-tinted dark backgrounds (`#0b111c`, `#0e1520`) are prohibited.
3. **Single Functional Accent**: Deep scientific teal-blue (`#1B5269` light / `#6FB1CA` dark) is reserved for links, active indicators, focus rings, interactive callouts, and primary physical data curves. Primary CTA buttons remain solid charcoal (`#141413` light / `#F5F3EE` dark) rather than saturated blue fills.
4. **Hairlines Before Shadows**: Structure is carried by crisp `1px` structural hairlines (`rgba(20, 20, 19, 0.10)` light / `rgba(245, 243, 238, 0.10)` dark) and generous whitespace rather than heavy blurred shadows or large rounded bubbles.
5. **Editorial Masthead & Asymmetric Rhythm**: Avoid generic four-equal-box KPI card rows. Pair high-craft optical serif display titles with frameless hairline key-fact strips and asymmetric modular grids.
6. **Zero Generic M3 Chrome**: Migrated pages use clean native semantic controls (`<button>`, `<a>`, `<input>`, `<dialog>`) with crisp hairline borders, subtle fills, and zero blue-purple ripple artifacts.

---

## 2. Color Tokens

### Light Mode (`:root`)

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Canvas | `--surface` | `#FAF9F5` | Page background |
| Elevated Card | `--surface-low` | `#FFFFFF` | Primary cards, reading sheets, drawers |
| Stone Recess | `--surface-container` | `#F3F1EA` | Segmented tracks, code panels, subtle bands |
| Warm Sand | `--surface-high` | `#EAE6DC` | Hover fills, table headers, subtle badges |
| Sand Deep | `--surface-variant` | `#E2DDD1` | Active pressed fills, progress track |
| Strong Ink | `--ink-strong` | `#141413` | Display titles, key values, primary text |
| Body Ink | `--ink` | `#262522` | Running prose, descriptions |
| Muted Ink | `--muted` | `#5E5B55` | Captions, secondary metadata |
| Subtle Ink | `--subtle` | `#7A766E` | Section indices (`01`), timestamps, placeholders |
| Hairline | `--outline` | `rgba(20, 20, 19, 0.10)` | Card edges, dividers, table rules |
| Strong Hairline | `--outline-strong` | `rgba(20, 20, 19, 0.22)` | Secondary buttons, inputs, hover borders |
| Primary CTA Bg | `--action-bg` | `#141413` | Primary button & active solid chip background |
| Primary CTA Fg | `--action-fg` | `#FAF9F5` | Primary button text |
| Primary Accent | `--primary` | `#1B5269` | Links, active underline, primary chart curve |
| Accent Container | `--primary-container` | `#E5EFF3` | Tonal callouts, active TOC fill |
| On Accent Container | `--on-primary-container` | `#0E3140` | Text inside tonal accent badges |
| Secondary Accent | `--secondary` | `#2B666B` | Secondary scientific curves & pipeline layer |
| Tertiary Accent | `--tertiary` | `#5B4B7A` | Tertiary series / agent governance layer |
| Good (Mineral Sage) | `--good` / `--good-bg` | `#1F6347` / `#E6F2EC` | Passed verification, online state |
| Warn (Mineral Ochre) | `--warn` / `--warn-bg` | `#8C5315` / `#F8EFE2` | Pending boundary, degraded state |
| Bad (Terracotta Red) | `--bad` / `--bad-bg` | `#9E302A` / `#FAEBE9` | Failure, alert, fault state |

### Dark Mode (`:root[data-theme="dark"]`)

| Role | Token | Value |
| :--- | :--- | :--- |
| Canvas | `--surface` | `#141413` |
| Elevated Card | `--surface-low` | `#1C1B19` |
| Stone Recess | `--surface-container` | `#23221F` |
| Warm Charcoal High | `--surface-high` | `#2C2A26` |
| Warm Charcoal Variant | `--surface-variant` | `#35332E` |
| Strong Ink | `--ink-strong` | `#F5F3EE` |
| Body Ink | `--ink` | `#E2DFD7` |
| Muted Ink | `--muted` | `#A49F96` |
| Subtle Ink | `--subtle` | `#858077` |
| Hairline | `--outline` | `rgba(245, 243, 238, 0.10)` |
| Strong Hairline | `--outline-strong` | `rgba(245, 243, 238, 0.22)` |
| Primary CTA Bg / Fg | `--action-bg` / `--action-fg` | `#F5F3EE` / `#141413` |
| Primary Accent | `--primary` | `#6FB1CA` |
| Accent Container | `--primary-container` | `#1B313B` |
| Good / Warn / Bad | `--good` / `--warn` / `--bad` | `#6DC29C` / `#E0A965` / `#E07D76` |

---

## 3. Typography (Self-Hosted WOFF2)

Self-hosted via `@fontsource-variable/*` in `src/shared/fonts.css` (Latin + Latin-Ext WOFF2 bundled directly into `dist/assets/` for zero CDN latency):

- **Display / Section Serif (`--display-font`)**:
  `'Newsreader Variable', 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STSong', Georgia, serif`
  - Hero `h1`: `clamp(2.35rem, 4.4vw, 3.85rem)`, weight `460`, line-height `1.08`, letter-spacing `-0.025em` (`-0.01em` in `zh-CN`), `font-variation-settings: "opsz" 48`.
  - Section `h2`: `clamp(1.65rem, 2.7vw, 2.35rem)`, weight `480`, line-height `1.16`, `font-variation-settings: "opsz" 32`.
  - Card / Article `h3`: `1.2rem–1.35rem`, weight `500`, line-height `1.3`.
- **Body & UI Sans (`--site-font`)**:
  `'Inter Variable', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', system-ui, -apple-system, sans-serif`
  - Running body prose: `0.95rem–1rem` (`15.2px–16px`), line-height `1.68`.
  - Technical doc prose: `0.96rem`, max measure `72ch`, line-height `1.78`.
- **Metrics, Indices & Code (`--mono-font`)**:
  `'JetBrains Mono Variable', 'Cascadia Mono', Consolas, ui-monospace, monospace`
  - Always apply `font-variant-numeric: tabular-nums` to KPI numbers, tables, timestamps, indices (`01`–`08`), and axis ticks.

---

## 4. Spacing, Radii & Elevation

- **Container Widths**:
  - `.shell`: `min(1200px, calc(100vw - 40px))` (mobile: `calc(100vw - 24px)`)
  - `.docs-shell`: `min(1440px, calc(100vw - 40px))`
- **Radii**:
  - `--radius-xs: 6px` (code chips, small badges)
  - `--radius-sm: 10px` (inputs, compact cards, segmented track inner items)
  - `--radius-md: 14px` (standard content cards, panels)
  - `--radius-lg: 18px` (featured workbench containers, instrument plates, dialogs)
  - `--radius-pill: 999px` (buttons, filter chips, pill tracks)
- **Elevation**:
  - Default card: `--surface-low` + `1px solid var(--outline)` + `--shadow-sm` (barely perceptible lift).
  - Hover state: border shifts to `--outline-strong` + `--shadow-hover` + gentle `-1px` translateY.

---

## 5. Standard Editorial Components

- **Topbar**: `64px` height, warm translucent frosted backdrop (`--topbar-bg`), `1px solid var(--outline)` bottom rule. Clean monospace/serif brand lockup on left, crisp text navigation links with `1.5px` bottom indicator rule on active route, compact theme/language hairline pill toggles on right.
- **Buttons**:
  - `.btn-primary`: Solid `--action-bg` / `--action-fg` pill, `height: 40px`, `padding: 0 20px`.
  - `.btn-secondary`: Transparent pill, `1px solid var(--outline-strong)`, fills with `--surface-container` on hover.
  - `.btn-ghost`: Borderless text link/button, subtle stone wash on hover.
  - `.icon-btn`: `36px × 36px` circle/rounded hairline button.
- **Fact Strip (Masthead Metrics)**:
  - Horizontal hairline-divided grid (`border-top` + `border-bottom: 1px solid var(--outline)`, vertical hairline separators on desktop) instead of 4 equal boxed KPI cards. Monospace micro-label above large optical serif/tabular figure and single-line footnote.
- **Instrument Plate (Canvas & Diagrams)**:
  - Interactive physics canvas (`dram-simulator.js`) renders as an archival laboratory instrument plate (`#181816` warm charcoal bed framed by `1px solid var(--outline-strong)`) with calibrated scientific teal (`#6FB1CA`), mineral sage (`#6DC29C`), warm amber (`#E0A965`), and terracotta (`#DE8268`) traces.
- **Native Dialogs**:
  - `<dialog class="ed-dialog">` with `--surface-low` background, `1px solid var(--outline-strong)`, `--radius-lg`, backdrop `rgba(20, 20, 19, 0.44)` + `backdrop-filter: blur(6px)`.

---

## 6. Rollout Waves

- **Wave 1**: `DESIGN.md`, self-hosted WOFF2 fonts (`src/shared/fonts.css`), unified `src/shared/tokens.css`, redesigned `src/shared/site-shell.js`, Home (`index.html`, `src/main.js`, `src/styles.css`, `dram-simulator.js`, `research-charts.js`, `agent-architecture.js`, `evidence.js`), and Docs (`docs/index.html`, `src/docs.js`, `src/docs.css`). Keep `--md-*` CSS vars bridged in `tokens.css` so Wave 2 pages remain intact during Wave 1 preview.
- **Wave 2** (after Wave 1 visual sign-off): `portal.html` (`www.xjtu.shop`), `/workflow/` (`workflow/index.html` + `automation-flow.js`), and `status.html` (`status.xjtu.shop`, reconciled with server live changes first).
