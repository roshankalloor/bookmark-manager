import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBifP9Gd3xqU7uWYey01xncaL2LG48p8as",
  authDomain: "bookmark-manager-97fba.firebaseapp.com",
  projectId: "bookmark-manager-97fba",
  storageBucket: "bookmark-manager-97fba.firebasestorage.app",
  messagingSenderId: "247003626645",
  appId: "1:247003626645:web:31711cbfbc117aed6aef9c",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);