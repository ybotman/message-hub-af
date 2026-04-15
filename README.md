# message-hub-af

MessageHub — Azure Functions backend for org communication in hierarchical niches.

## Status

**Phase 1a scaffold — 2026-04-15.** Not yet deployed. Endpoints: `GET /v1/health`, `GET /v1/app-config` (stub).

## Stack

- Azure Functions v4, TypeScript, consumption plan
- MongoDB Atlas M0 (separate project from calendar-be-af)
- Firebase Admin SDK auth
- Azure Storage Queue for fanout
- Azure SignalR Free (Phase 2+)

## Environments

| Env | Function App | Atlas Project | DB |
|---|---|---|---|
| DEVL (local) | local func host | MessageHub-Test | MessageHubDevl |
| TEST | MessageHubAF-TEST | MessageHub-Test | MessageHubTest |
| PROD | MessageHubAF-PROD | MessageHub-Prod | MessageHubProd |

## Local dev

```
cp local.settings.example.json local.settings.json
# fill MONGODB_URI, FIREBASE_SERVICE_ACCOUNT_PATH, etc
npm install
npm run dev
```

Default port: 7073 (avoids calendar-be-af's 7071).

## Docs

- Strategy: `../MessageHub/docs/STRATEGY.md`
- API contract: `../MessageHub/docs/API_CONTRACT.md`
- Schema: `../MessageHub/docs/META_MODEL.md`

## Ownership

Fulton (backend). Part of HDTS/MasterCalendar ecosystem.
