import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "srilinks4k-d79b0.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "srilinks4k-d79b0",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "srilinks4k-d79b0.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "521896668238",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:521896668238:web:7423e5baa781219423e71f",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-SKZ6PRDH63"
};

// Initialize Firebase only when API key is configured
const app = firebaseConfig.apiKey ? initializeApp(firebaseConfig) : null;
if (app) {
  getAnalytics(app);
}

// Initialize Auth and Firestore with the app instance
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export default app;
