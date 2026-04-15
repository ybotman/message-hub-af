# Deployment

Mirrors calendar-be-af pattern: named Function Apps per env (not slots).

## Apps

- `MessageHubAF-DEVL` — local dev target; rarely pushed (manual for smoke)
- `MessageHubAF-TEST` — auto-deploy from `TEST` branch
- `MessageHubAF-PROD` — deploy from `PROD` branch, explicit approval only

## Deploy command (manual, pre-CI)

```bash
# 1. Install + build
npm ci --production
npm run build

# 2. Full zip (MUST include node_modules — see calendar-be-af retro 2026-03-30)
zip -r /tmp/mhaf-deploy.zip . \
  -x "*.git*" \
  -x ".github/*" \
  -x "test/*" \
  -x "docs/*" \
  -x "*.md" \
  -x "local.settings.json"

# 3. Deploy via az CLI (NOT func — func excludes node_modules)
az functionapp deployment source config-zip \
  --name MessageHubAF-TEST \
  --resource-group MessageHub-RG \
  --src /tmp/mhaf-deploy.zip
```

Ensure `WEBSITE_RUN_FROM_PACKAGE=1` in app settings. Do NOT set `SCM_DO_BUILD_DURING_DEPLOYMENT`.

## App settings (per env)

```
MONGODB_URI                  (from Atlas — env-specific)
MONGODB_DB                   (MessageHubDevl | MessageHubTest | MessageHubProd)
FIREBASE_PROJECT_ID          tangotiempo-257c1 (reused)
FIREBASE_SERVICE_ACCOUNT_JSON  (paste JSON; app reads via env, not file, in Azure)
FANOUT_QUEUE_NAME            fanout-jobs
FANOUT_DLQ_NAME              fanout-dlq
FANOUT_SYNC_THRESHOLD        200
RATE_LIMIT_ENABLED           true
APP_VERSION                  (auto-bumped per promotion)
```

## Branch → env

- `DEVL` → local only
- `TEST` → MessageHubAF-TEST (CR for risky changes)
- `PROD` → MessageHubAF-PROD (explicit approval, see MasterCalendar/docs/PROD-DEPLOY-PROTECTION.md)
