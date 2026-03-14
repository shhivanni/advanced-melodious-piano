// src/services/firebaseSetup.js
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";

// ⚠️ REPLACE WITH YOUR ACTUAL FIREBASE CONFIG ⚠️
const firebaseConfig = {
  apiKey: "AIzaSyAvZqiODwLo-mRPBVK7CLN2Q028hECQS7A",
  authDomain: "myproject-a48d7.firebaseapp.com",
  projectId: "myproject-a48d7",
  storageBucket: "myproject-a48d7.firebasestorage.app",
  messagingSenderId: "782768669643",
  appId: "1:782768669643:web:e3ebf7f6cce592d5132c4e",
  measurementId: "G-QMF1MCMR0C"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Silently log in to get a token for the AI Proxy
export const authenticateSilently = async () => {
  try {
    await signInAnonymously(auth);
    console.log("Silently authenticated for AI access.");
  } catch (error) {
    console.error("Firebase Auth Error:", error);
  }
};