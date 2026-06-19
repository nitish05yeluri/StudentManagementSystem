import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Your Firebase web app configuration.
const firebaseConfig = {
  apiKey: "AIzaSyAAejDp0n5l3PUL-PtcoibyKo3mvntXtE0",
  authDomain: "studentmanagementsystem-8db99.firebaseapp.com",
  projectId: "studentmanagementsystem-8db99",
  storageBucket: "studentmanagementsystem-8db99.firebasestorage.app",
  messagingSenderId: "65529583627",
  appId: "1:65529583627:web:4ab6c7bc91101ebe330f0e",
  measurementId: "G-8PQL5PWJGV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export default app;
