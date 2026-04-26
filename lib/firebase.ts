
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

const apiKey = process.env.FIREBASE_API_KEY;

// Check if we have valid-looking config
export const isFirebaseEnabled = !!apiKey && apiKey !== "PLACEHOLDER_KEY" && apiKey.length > 10;

const firebaseConfig = {
  apiKey: apiKey || "DISABLED",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

export let db: Firestore | null = null;
export let auth: Auth | null = null;
let app: FirebaseApp | null = null;

const initialize = () => {
  if (!isFirebaseEnabled) {
    console.log("Vantage: No Firebase API Key found. Switching to Local Demo Mode.");
    return;
  }

  try {
    const existingApps = getApps();
    if (existingApps.length > 0) {
      app = existingApps[0];
    } else {
      app = initializeApp(firebaseConfig);
    }
    db = getFirestore(app);
    auth = getAuth(app);
    console.log("Vantage: Cloud Engine & Auth initialized.");
  } catch (error) {
    console.error("Vantage: Firebase Initialization Failed:", error);
  }
};

initialize();

export const getDb = (): Firestore | null => db;
export const getVantageAuth = (): Auth | null => auth;
