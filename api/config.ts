import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAREFZKbeAM3K76u9V7C2wqX4oSCpI9ddA",
  authDomain: "mytodoapp-2932a.firebaseapp.com",
  projectId: "mytodoapp-2932a",
  storageBucket: "mytodoapp-2932a.firebasestorage.app",
  messagingSenderId: "512745975377",
  appId: "1:512745975377:web:0adef5caa6a8c0bd969270",
  measurementId: "G-M391XW4NRQ"
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app); // ใช้จัดการ Database
export const auth = getAuth(app);    // ใช้จัดการ Login