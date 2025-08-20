// Firebase via CDN (ESM)
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBTfOjuUjb9vVXCdE01pZP3mT1eEAgJMF8",
  authDomain: "rosietrack-e822c.firebaseapp.com",
  projectId: "rosietrack-e822c",
  appId: "1:1085754683487:web:d2f0b9f8f4a3c1e2b3a4d5",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const appId = firebaseConfig.appId;
