const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function normalizePrivateKey(raw) {
  return raw.replace(/\\n/g, '\n');
}

function getApp() {
  if (admin.apps.length) {
    return admin.app();
  }

  const projectId = required('FIREBASE_PROJECT_ID');
  const clientEmail = required('FIREBASE_CLIENT_EMAIL');
  const privateKey = normalizePrivateKey(required('FIREBASE_PRIVATE_KEY'));

  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
  });
}

function getFirestore() {
  const db = getApp().firestore();
  const databaseId = process.env.FIRESTORE_DATABASE_ID;
  if (databaseId && databaseId !== '(default)' && typeof db.databaseId === 'undefined' && admin.firestore.getFirestore) {
    return admin.firestore.getFirestore(getApp(), databaseId);
  }
  return db;
}

function getFirestoreRestBaseUrl() {
  if (process.env.FIRESTORE_REST_BASE_URL) {
    return process.env.FIRESTORE_REST_BASE_URL;
  }
  const projectId = required('FIREBASE_PROJECT_ID');
  const databaseId = process.env.FIRESTORE_DATABASE_ID || '(default)';
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}`;
}

module.exports = {
  admin,
  getApp,
  getFirestore,
  getFirestoreRestBaseUrl,
};
