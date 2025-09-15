import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBBqS0-1w4mMvy-3d5253h9JGFmp7GxI1w",
  authDomain: "login-9110f.firebaseapp.com",
  projectId: "login-9110f",
  storageBucket: "login-9110f.firebasestorage.app",
  messagingSenderId: "173361424470",
  appId: "1:173361424470:web:8b20fda43e18900c8d73f7",
  measurementId: "G-N2M1KT55D3"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

