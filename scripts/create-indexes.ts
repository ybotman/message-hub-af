import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;
if (!uri || !dbName) {
  console.error('MONGODB_URI and MONGODB_DB required');
  process.exit(1);
}

const plans: Record<string, Array<{ keys: Record<string, 1 | -1>; opts?: Record<string, unknown> }>> = {
  app_configs: [{ keys: { appId: 1 }, opts: { unique: true } }],
  nodes: [
    { keys: { appId: 1, parentId: 1 } },
    { keys: { appId: 1, type: 1, slug: 1 }, opts: { unique: true } },
    { keys: { appId: 1, ancestors: 1 } },
  ],
  memberships: [
    { keys: { appId: 1, userId: 1, status: 1 } },
    { keys: { appId: 1, nodeId: 1, roleId: 1 } },
    { keys: { appId: 1, userId: 1, nodeId: 1, roleId: 1 }, opts: { unique: true } },
  ],
  effective_memberships: [{ keys: { appId: 1, nodeId: 1, permissions: 1 } }],
  subscriptions: [{ keys: { appId: 1, userId: 1, nodeId: 1 }, opts: { unique: true } }],
  users: [{ keys: { _id: 1 } }],
  groups: [
    { keys: { appId: 1, ownerNodeId: 1 } },
    { keys: { appId: 1, name: 1 } },
  ],
  threads: [
    { keys: { appId: 1, 'scope.rootNodeId': 1, lastMessageAt: -1 } },
    { keys: { appId: 1, status: 1, lastMessageAt: -1 } },
  ],
  messages: [
    { keys: { threadId: 1, createdAt: -1, _id: -1 } },
    { keys: { appId: 1, authorUserId: 1, createdAt: -1 } },
  ],
  inbox_entries: [
    { keys: { appId: 1, userId: 1, lastMessageAt: -1 } },
    { keys: { appId: 1, userId: 1, unread: 1, lastMessageAt: -1 } },
    { keys: { threadId: 1, userId: 1 }, opts: { unique: true } },
  ],
  fanout_jobs: [
    { keys: { threadId: 1 } },
    { keys: { status: 1, startedAt: -1 } },
  ],
  rate_counters: [
    { keys: { userId: 1, bucket: 1, windowStart: 1 }, opts: { unique: true } },
    { keys: { windowStart: 1 }, opts: { expireAfterSeconds: 86400 } },
  ],
  idempotency: [
    { keys: { key: 1, userId: 1 }, opts: { unique: true } },
    { keys: { expiresAt: 1 }, opts: { expireAfterSeconds: 0 } },
  ],
};

const client = new MongoClient(uri);
await client.connect();
const db = client.db(dbName);

for (const [coll, indexes] of Object.entries(plans)) {
  for (const idx of indexes) {
    const name = await db.collection(coll).createIndex(idx.keys, idx.opts || {});
    console.log(`[${coll}] ${name}`);
  }
}

await client.close();
console.log('Done.');
