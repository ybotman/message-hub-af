import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getDb } from '../db/mongo.js';
import { requireAuth, AuthError } from '../middleware/auth.js';
import { errorResponse } from '../lib/errors.js';

app.http('appConfig', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'app-config',
  handler: async (req: HttpRequest, ctx: InvocationContext): Promise<HttpResponseInit> => {
    try {
      const { appId } = await requireAuth(req);
      const db = await getDb();
      const doc = await db.collection('app_configs').findOne({ appId });
      if (!doc) return errorResponse('NOT_FOUND', `No app_config for appId ${appId}`);
      return { status: 200, jsonBody: doc };
    } catch (err) {
      if (err instanceof AuthError) return errorResponse(err.code, err.message);
      ctx.error('app-config failed', err);
      return errorResponse('INTERNAL', 'Unexpected error');
    }
  },
});
