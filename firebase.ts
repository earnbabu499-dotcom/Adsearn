import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDx-FtCzyzFDtlGNVAo2HHb6f2iU_DsIiU",
  authDomain: "bhartiya-892db.firebaseapp.com",
  databaseURL: "https://bhartiya-892db-default-rtdb.firebaseio.com",
  projectId: "bhartiya-892db",
  storageBucket: "bhartiya-892db.firebasestorage.app",
  messagingSenderId: "435743019368",
  appId: "1:435743019368:web:f4fcf34d5a84e951ee46dd",
  measurementId: "G-4RL3RGKP8G"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);