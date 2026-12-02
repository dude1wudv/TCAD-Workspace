# xjtu.shop public research site

Public presentation and service-status pages for the DRAM single-event-effects
research project.

## Local development

```powershell
npm ci
npm run dev
```

Build the static site:

```powershell
npm run build
```

Run the status-checker tests:

```powershell
npm run test:status
```

The production static output is written to `dist/`. The status page is built
from the same source and expects a redacted `status.json` next to its deployed
static files.

## Page interactions

The research tabs switch between steps, evidence, and validation. Evidence
cards support mouse, touch, and keyboard selection. Filter chips change the
selected material's overview, record fields, and reproduction note. The
dialog holds the extended explanation.

The visual diagrams illustrate research structure. Service badges read the
public status document; data older than three minutes is shown as awaiting
an update. Motion follows `prefers-reduced-motion`. The page uses self-hosted
fonts and local SVG icons.

The status dashboard reads the formal month-one case manifest, original run
evidence, and the private Codex progress store. Core, reserve and reusable
controls have separate denominators. Parameter conditions and individual
cases expand on demand and support status filters. Codex records issues,
current actions and next steps through the local CLI.
Tabs support keyboard navigation and refresh every minute.
Task observations have their own timestamp: older observations are labeled as
snapshots and their elapsed time stops at the observation time. Missing
metrics display as unknown. Historical archive counts are separate from
the plan's solver-completion and scientific-acceptance counts.
Recorded time may include waiting and
collection delays and is summed across groups, rather than measured CPU time.

## Public routes

- `www.xjtu.shop` — public portal for the research site, documentation, workflow, and status dashboard
- `tcad.xjtu.shop` — research presentation homepage (architecture, verified simulation results, interactive SVG charts, and 4-tier evidence boundary)
- `tcad.xjtu.shop/workflow/` — research workflow & server automation walkthrough (D0/G0 8-step evidence chain, traceable AI skills ledger, interactive server automation/recovery/sanitization diagram, deployment timeline, and 5-tier evidence maturity)
- `tcad.xjtu.shop/docs/` — technology documentation site (Geant4, Sentaurus TCAD + atomic C++ PMI, `R → A → F` physics-constrained predictor, `server-codex-v2` autonomy, and read-only telemetry stack)
- `tcad.xjtu.shop/game/` — Flip Archive, a bilingual browser mystery with three fictional DRAM cases
- `status.xjtu.shop` — public resources, simulation observations and service status

The five pages share the [site design system](DESIGN.md), light and dark themes,
Chinese and English controls, native HTML controls, and self-hosted fonts.

`xjtu.shop` redirects to `www.xjtu.shop`. The previous preview route
`status.xjtu.shop/research` redirects to `https://tcad.xjtu.shop/`.

`api.xjtu.shop` and `lab.xjtu.shop` remain reserved for
future controlled services.

## Server boundary

The public site is intended to run on the Rocky9 host. It must not proxy
requests into the CentOS7 simulation guest or expose SSH, task paths, run IDs,
license details, or scheduler controls. The status checker only emits the
small public schema used by the status page.

## Flip Archive

Open `/game/` with `npm run dev` or `npm run preview` after building. Test
results and the third case's research suggestions come from local teaching
scenarios in `game/cases.js`. Completed cases and sound preference are stored
in the player's browser. Closing all three cases unlocks three blind samples.
In a blind review, you can submit after either test. A conclusion of
insufficient evidence leaves the sample open and preserves any unused test.

The three illustrations in `game/assets/` were generated with ImageGen. The
cover shows an amber particle trail over a miniature DRAM die. The workbench
shows the whole die without the trail. The cross-section uses the same warm
graphite, copper, and ceramic materials. The two sounds are Kenney's CC0
Interface Sounds (`click_001.wav` and `confirmation_001.wav`).

## Data updates

See [ops/PROGRESS-INTERFACE.md](ops/PROGRESS-INTERFACE.md) for the Codex SQLite
interface, and [ops/DATA-SOURCES.md](ops/DATA-SOURCES.md) for case binding,
freshness, privacy and publication behavior. Public HTTP endpoints are read-only.
