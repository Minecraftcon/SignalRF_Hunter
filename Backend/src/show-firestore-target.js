const dotenv = require('dotenv');
const { getFirestoreRestBaseUrl } = require('./firebase-admin');

dotenv.config();

console.log(getFirestoreRestBaseUrl());
