import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getDb } from '../db/mongo.js';
import { trackEvent, trackException, trackMetric } from '../lib/telemetry.js';

app.http('health', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'health',
  handler: async (_req: HttpRequest, ctx: InvocationContext): Promise<HttpResponseInit> => {
    const started = Date.now();
    let mongoOk = false;
    let mongoLatencyMs: number | null = null;
    let mongoError: string | null = null;
    try {
      const db = await getDb();
      const t0 = Date.now();
      await db.admin().ping();
      mongoLatencyMs = Date.now() - t0;
      mongoOk = true;
    } catch (err) {
      ctx.log('health: mongo ping failed', err);
      mongoError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      trackException(err, { source: 'health.mongoPing' });
    }

    if (mongoLatencyMs != null) trackMetric('health.mongoPingMs', mongoLatencyMs);
    trackEvent('health.checked', { status: mongoOk ? 'ok' : 'degraded' });

    return {
      status: mongoOk ? 200 : 503,
      jsonBody: {
        status: mongoOk ? 'ok' : 'degraded',
        version: process.env.APP_VERSION || '0.1.0',
        env: process.env.AZURE_FUNCTIONS_ENVIRONMENT || 'local',
        dbName: process.env.MONGODB_DB || null,
        mongo: { ok: mongoOk, latencyMs: mongoLatencyMs, error: mongoError },
        totalMs: Date.now() - started,
      },
    };
  },
});
