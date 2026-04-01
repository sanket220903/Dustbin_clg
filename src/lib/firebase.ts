import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDQlIUJxlaPv5F-ziOLh47ZrLu3kf-PhH8",
  authDomain: "dustbin-c76d9.firebaseapp.com",
  databaseURL: "https://dustbin-c76d9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dustbin-c76d9",
  storageBucket: "dustbin-c76d9.firebasestorage.app",
  messagingSenderId: "483464705402",
  appId: "1:483464705402:web:63d5d4c83b74815d26d2c3",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const firestore = getFirestore(app);
export default app;
