
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// IMPORTANT: Replace the placeholder values below with your actual
// Firebase project's configuration.
const firebaseConfig = {
  "projectId": "agentfire-signature-blaze",
  "appId": "1:1037452288891:web:5fcd8213eb921eea50d3de",
  "storageBucket": "agentfire-signature-blaze.appspot.com",
  "apiKey": "AIzaSyDpcoxVniKJT47f4kYiWC4kgEvd-wU0NtA",
  "authDomain": "agentfire-signature-blaze.firebaseapp.com",
  "messagingSenderId": "1037452288891"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
