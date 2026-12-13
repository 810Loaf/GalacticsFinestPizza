import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBkh33vmzdHPi_KteJHmCY0oeI4rC4T0yo",
  authDomain: "galacticsfinestpizza.firebaseapp.com",
  projectId: "galacticsfinestpizza",
  storageBucket: "galacticsfinestpizza.firebasestorage.app",
  messagingSenderId: "611015090418",
  appId: "1:611015090418:web:4784628a1418f9e0f5706b",
  measurementId: "G-50VWVG1QSZ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const form = document.getElementById("resetForm");
const msgEl = document.getElementById("msg");

function showMsg(text, isErr = false) {
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.classList.toggle("err", isErr);
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("resetEmail")?.value.trim() || "";

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return showMsg("Enter a valid email address.", true);
  }

  try {
    showMsg("Sending reset link...");
    await sendPasswordResetEmail(auth, email);
    showMsg("Reset link sent. Check your inbox.");
  } catch (err) {
    showMsg(err.message, true);
  }
});
