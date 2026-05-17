# Signal Hunt Backend

This folder contains the Firestore-backed backend scaffold for Signal Hunt.

## What is here

- `firestore.rules`
  - starter Firestore security rules
- `src/firebase-admin.js`
  - Firebase Admin bootstrap
- `src/schema.js`
  - canonical document builders for users, rooms, players, tracking, tasks
- `src/seed-firestore.js`
  - seeds the first Firestore documents so the project has a concrete backend shape

## Setup

1. Copy `.env.example` to `.env`
2. Fill in Firebase Admin credentials from a Firebase service account
3. Install dependencies:

```bash
cd Backend
npm install
```

4. Run the seed:

```bash
npm run seed
```

## Firestore target

This scaffold is preconfigured to target:

- project: `auth-4-sihnt`
- database: `(default)`
- REST base:

```text
https://firestore.googleapis.com/v1/projects/auth-4-sihnt/databases/(default)
```

Important:
- that URL alone is not enough to write live documents
- Firestore REST writes still require auth
- this backend uses Firebase Admin credentials, which is the right path for trusted server writes

## What the seed creates

- `system/config/app`
- `system/config/schema`
- `system/config/roles`
- `rooms/_template`
- `rooms/_template/tasks/checkin`

The seed does **not** create fake users.

## Firestore model

- `users/{uid}`
- `rooms/{roomId}`
- `rooms/{roomId}/players/{uid}`
- `rooms/{roomId}/tracking/{uid}`
- `rooms/{roomId}/meetings/{meetingId}`
- `rooms/{roomId}/tasks/{taskId}`
- `rooms/{roomId}/private/roles/{uid}`
