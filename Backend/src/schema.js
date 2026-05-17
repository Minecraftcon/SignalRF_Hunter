const { admin } = require('./firebase-admin');

function now() {
  return admin.firestore.FieldValue.serverTimestamp();
}

function appConfigDoc() {
  return {
    name: 'Signal Hunt',
    tracking: {
      minMoveMeters: 3,
      minIntervalMs: 500,
      maxAcceptedAccuracyMeters: 35,
      graceTimeoutMs: 30000,
    },
    roomDefaults: {
      minPlayers: Number(process.env.ROOM_MIN_PLAYERS || 3),
      maxPlayers: Number(process.env.ROOM_MAX_PLAYERS || 12),
    },
    updatedAt: now(),
  };
}

function schemaDoc() {
  return {
    version: 1,
    collections: {
      users: 'users/{uid}',
      rooms: 'rooms/{roomId}',
      players: 'rooms/{roomId}/players/{uid}',
      tracking: 'rooms/{roomId}/tracking/{uid}',
      meetings: 'rooms/{roomId}/meetings/{meetingId}',
      tasks: 'rooms/{roomId}/tasks/{taskId}',
      privateRoles: 'rooms/{roomId}/private/roles/{uid}',
    },
    updatedAt: now(),
  };
}

function rolesDoc() {
  return {
    allowed: ['player', 'operator', 'admin'],
    gameplayRoles: ['crewmate', 'impostor'],
    updatedAt: now(),
  };
}

function roomTemplateDoc() {
  return {
    code: '_template',
    hostUid: null,
    phase: 'lobby',
    started: false,
    meetingActive: false,
    sabotage: 'none',
    winner: 'none',
    minPlayers: Number(process.env.ROOM_MIN_PLAYERS || 3),
    maxPlayers: Number(process.env.ROOM_MAX_PLAYERS || 12),
    createdAt: now(),
    updatedAt: now(),
  };
}

function taskTemplateDoc() {
  return {
    type: 'qr',
    label: 'Checkin QR',
    description: 'Reach location and scan QR checkpoint.',
    active: true,
    codeHint: 'AVX2',
    requiresGps: true,
    requiresQr: true,
    createdAt: now(),
    updatedAt: now(),
  };
}

function userProfileDoc({ uid, displayName = '', provider = 'unknown' }) {
  return {
    uid,
    displayName,
    username: '',
    photoURL: '',
    role: 'player',
    providers: [provider],
    createdAt: now(),
    updatedAt: now(),
    lastSeenAt: now(),
  };
}

function roomPlayerDoc({ uid, displayName = '' }) {
  return {
    uid,
    displayName,
    alive: true,
    connected: true,
    joinedAt: now(),
    lastSeenAt: now(),
  };
}

function trackingDoc() {
  return {
    lat: null,
    lng: null,
    accuracy: null,
    bearing: null,
    speed: null,
    updatedAt: now(),
  };
}

module.exports = {
  appConfigDoc,
  schemaDoc,
  rolesDoc,
  roomTemplateDoc,
  taskTemplateDoc,
  userProfileDoc,
  roomPlayerDoc,
  trackingDoc,
};
