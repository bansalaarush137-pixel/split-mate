// Firebase setup (modular CDN SDK). Paste your own web-app config below.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const firebaseConfig={
  apiKey:'PASTE_API_KEY',
  authDomain:'PASTE_PROJECT_ID.firebaseapp.com',
  projectId:'PASTE_PROJECT_ID',
  appId:'PASTE_APP_ID'
};
// This config is not a secret. Real protection comes from firestore.rules.
export const configured=!Object.values(firebaseConfig).some(v=>String(v).includes('PASTE_'));
export const app=configured?initializeApp(firebaseConfig):null;
export const auth=configured?getAuth(app):null;
export const db=configured?getFirestore(app):null;
// Friends sign in with a username; Firebase needs an email, so we derive an internal one.
export const toEmail=u=>u.trim().toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@splitmate.app';
