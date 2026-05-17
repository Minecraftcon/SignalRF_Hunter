const { getFirestore, getFirestoreRestBaseUrl } = require('./firebase-admin');
const {
  appConfigDoc,
  schemaDoc,
  rolesDoc,
  roomTemplateDoc,
  taskTemplateDoc,
} = require('./schema');

async function seed() {
  const db = getFirestore();

  const writes = [
    db.doc('system/config/app').set(appConfigDoc(), { merge: true }),
    db.doc('system/config/schema').set(schemaDoc(), { merge: true }),
    db.doc('system/config/roles').set(rolesDoc(), { merge: true }),
    db.doc('rooms/_template').set(roomTemplateDoc(), { merge: true }),
    db.doc('rooms/_template/tasks/checkin').set(taskTemplateDoc(), { merge: true }),
  ];

  await Promise.all(writes);

  console.log('Firestore seed complete.');
  console.log(`Target: ${getFirestoreRestBaseUrl()}`);
  console.log('Created/updated:');
  console.log('- system/config/app');
  console.log('- system/config/schema');
  console.log('- system/config/roles');
  console.log('- rooms/_template');
  console.log('- rooms/_template/tasks/checkin');
}

seed().catch((error) => {
  console.error('Firestore seed failed:', error.message);
  process.exitCode = 1;
});
