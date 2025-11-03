// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBA0IDbjfDsMiOHDkx69s3Jg9fsAZ5X-z4",
  authDomain: "barbervision-5399a.firebaseapp.com",
  projectId: "barbervision-5399a",
  storageBucket: "barbervision-5399a.firebasestorage.app",
  messagingSenderId: "391957420727",
  appId: "1:391957420727:web:02f13a83cbeb183a5e0b32",
  measurementId: "G-6TYNSTRMSM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app)
export const auth = getAuth(app)