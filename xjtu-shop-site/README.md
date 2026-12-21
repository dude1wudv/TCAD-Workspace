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

## Public routes

| Entry | Purpose |
| --- | --- |
| `www.xjtu.shop` | Research portal and interactive cell illustration |
| `tcad.xjtu.shop` | Particle strike illustration, archived waveforms and evidence |
| `tcad.xjtu.shop/desk/` | Trace viewer, cases and prediction form |
| `tcad.xjtu.shop/workflow/` | Eight-step workflow and automation diagrams |
| `tcad.xjtu.shop/docs/` | Searchable technical documentation |
| `tcad.xjtu.shop/game/` | Flip Archive, an educational investigation with local saves |
| `status.xjtu.shop` | Read-only telemetry and service health |

Frontends share local fonts and the palette in `src/shared/dream.css`.
The default is dark. Readers can change the theme and language.
See [DESIGN.md](DESIGN.md) for typography, motion and interaction checks.

The portal artwork is decorative. The device drawing illustrates structure
and incident tracks. Archived readout data is labelled with its diagnostic
context. Live summaries use published observations and display stale and
unavailable states. Collection, solver completion and scientific acceptance
have separate meanings.

The local static preview uses bundled fallbacks when telemetry or the desk
API is absent. Deploy fingerprinted assets before switching HTML entries.
Preserve server-managed live data, API routes and previous assets.

## Server boundary

The public site is intended to run on the Rocky9 host. It must not proxy
requests into the CentOS7 simulation guest or expose SSH, task paths, run IDs,
license details, or scheduler controls. The status checker only emits the
small public schema used by the status page.

## Data updates

See [ops/PROGRESS-INTERFACE.md](ops/PROGRESS-INTERFACE.md) for the Codex SQLite
interface, and [ops/DATA-SOURCES.md](ops/DATA-SOURCES.md) for case binding,
freshness, privacy and publication behavior. Public HTTP endpoints are read-only.
