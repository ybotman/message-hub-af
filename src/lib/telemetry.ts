import appInsights from 'applicationinsights';

let initialized = false;
let client: appInsights.TelemetryClient | null = null;

export function initTelemetry(): void {
  if (initialized) return;
  const conn = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
  if (!conn) {
    console.warn('APPLICATIONINSIGHTS_CONNECTION_STRING not set — telemetry disabled');
    initialized = true;
    return;
  }
  appInsights
    .setup(conn)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectConsole(true, true)
    .setUseDiskRetryCaching(true)
    .setSendLiveMetrics(false)
    .setDistributedTracingMode(appInsights.DistributedTracingModes.AI_AND_W3C);
  appInsights.defaultClient.context.tags[appInsights.defaultClient.context.keys.cloudRole] =
    process.env.WEBSITE_SITE_NAME || 'message-hub-af';
  appInsights.defaultClient.commonProperties = {
    appVersion: process.env.APP_VERSION || '0.1.0',
    env: (process.env.WEBSITE_SITE_NAME || '').replace(/^MessageHubAF-/, '').toLowerCase() || 'local',
    dbName: process.env.MONGODB_DB || 'unknown',
  };
  appInsights.start();
  client = appInsights.defaultClient;
  initialized = true;
  console.log('telemetry: App Insights started');
}

export function trackEvent(name: string, properties?: Record<string, string>, measurements?: Record<string, number>): void {
  if (!client) return;
  client.trackEvent({ name, properties, measurements });
}

export function trackException(err: unknown, properties?: Record<string, string>): void {
  if (!client) return;
  const exception = err instanceof Error ? err : new Error(String(err));
  client.trackException({ exception, properties });
}

export function trackMetric(name: string, value: number, properties?: Record<string, string>): void {
  if (!client) return;
  client.trackMetric({ name, value, properties });
}
