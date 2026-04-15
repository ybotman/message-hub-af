# Pagination cursors

Format: opaque base64-encoded JSON of `{t, id}`.

- `t` — primary sort field (ISO string)
  - Inbox: `lastMessageAt`
  - Messages: `createdAt`
  - Threads list: `lastMessageAt`
- `id` — document `_id` as tiebreaker (stable under concurrent inserts)

## Encoding

```ts
Buffer.from(JSON.stringify({ t: doc.lastMessageAt, id: doc._id.toString() })).toString('base64url')
```

## Decoding contract

Server rejects malformed cursors with `400 VALIDATION`. Client must treat `nextCursor` as opaque and never construct one.

## Query shape

```
find({ ...filter, $or: [
  { [sortField]: { $lt: cursor.t } },
  { [sortField]: cursor.t, _id: { $lt: ObjectId(cursor.id) } }
]}).sort({ [sortField]: -1, _id: -1 }).limit(limit + 1)
```

Fetch `limit+1`; if you get the extra row, its `{t, id}` becomes `nextCursor`.
