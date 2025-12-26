// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAUtCU00TOof_tag08hTviyH8cpQ3Jbp_o",
  authDomain: "studybuddy-40513.firebaseapp.com",
  databaseURL: "https://studybuddy-40513-default-rtdb.firebaseio.com",
  projectId: "studybuddy-40513",
  storageBucket: "studybuddy-40513.firebasestorage.app",
  messagingSenderId: "457432467650",
  appId: "1:457432467650:web:4ae05a6f7c84a81b43535b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;