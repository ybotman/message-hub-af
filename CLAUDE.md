# message-hub-af — Project Documentation

> **NOTE:** This file is project documentation, NOT a persona identity file.
> Persona identity is set at launch via `--append-system-prompt-file ~/.claude/personas/fulton.md`.
> Fulton owns both calendar-be-af and message-hub-af.

## What this is

MessageHub Azure Functions backend. Implements org-comm primitives (broadcast/escalation/discussion threads, inbox, memberships, groups) over a hierarchy defined by a per-appId `app_configs` document.

Phase 1a scope: BHS POC at $0/mo. See `../MessageHub/docs/STRATEGY.md` §5.

## Docs (authoritative, in sibling repo)

- `../MessageHub/docs/STRATEGY.md` — long-term plan
- `../MessageHub/docs/API_CONTRACT.md` — endpoint contract (build to this)
- `../MessageHub/docs/META_MODEL.md` — schema + indexes (apply via `scripts/create-indexes.ts`)
- `../MessageHub/docs/BHS_CONFIG.md` — BHS niche config (seed)

## Code boundaries

Fulton owns message-hub-af. Do NOT edit:
- `../MessageHub/` (Herald's frontend)
- `../MasterCalendar/calendar-be-af/` (same owner but different product — keep separate PRs + tickets)

## Key conventions (from calendar-be-af, carried here)

- **Named apps per env** (not slots): `MessageHubAF-DEVL/-TEST/-PROD`
- **Full-zip deploy** via `az functionapp deployment source config-zip` — NEVER `func` CLI (excludes node_modules)
- **Register functions** by importing in `src/index.ts` + using `app.http(...)` in each file
- **Version in package.json** bumps per promotion (DEVL→TEST: patch, TEST→PROD: explicit)

## JIRA

Project key: `MH` (separate from `CALBEAF`).

## External refs

- Firebase project: `tangotiempo-257c1` (reused across appIds)
- Atlas cluster names: `MessageHub-Test` + `MessageHub-Prod`
