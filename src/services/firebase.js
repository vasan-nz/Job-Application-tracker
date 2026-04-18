import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBHglHr0OBTth9rQnoR99d0cpGKYiYgLDU",
  authDomain: "job-app-95e76.firebaseapp.com",
  projectId: "job-app-95e76",
  storageBucket: "job-app-95e76.firebasestorage.app",
  messagingSenderId: "33333082055",
  appId: "1:33333082055:web:31f079d972ad773790cbe2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services you will use
export const auth = getAuth(app);
export const db = getFirestore(app);