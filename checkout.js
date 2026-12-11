import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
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

function ensureAccountBox() {
  let box = document.getElementById("myAccountPanel");
  if (box) return box;

  box = document.createElement("section");
  box.id = "myAccountPanel";
  box.className = "panel";
  box.style.maxWidth = "520px";
  box.style.margin = "24px auto";
  box.style.display = "none";
  document.querySelector("main")?.prepend(box);
  return box;
}

onAuthStateChanged(auth, (currentUser) => {
  const nav = document.getElementById("nav");
  const box = ensureAccountBox();
  if (!nav) return;

  let accountLink = nav.querySelector('a[href="login.html"], a[data-account-link]');
  if (!accountLink) {
    accountLink = document.createElement("a");
    nav.appendChild(accountLink);
  }

  if (currentUser) {
    accountLink.href = "#my-account";
    accountLink.textContent = "MY ACCOUNT";
    accountLink.dataset.accountLink = "true";

    accountLink.onclick = (e) => {
      e.preventDefault();
      box.style.display = box.style.display === "none" ? "block" : "none";
      box.innerHTML = `
        <h2>MY ACCOUNT</h2>
        <p><strong>Email:</strong> ${currentUser.email}</p>
        <p><strong>Password:</strong> •••••••• (hidden for security)</p>
        <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:16px;">
          <button class="btn mint-solid" id="resetPassBtn" type="button">Reset Password Email</button>
          <button class="btn red" id="logoutBtn" type="button">Log Out</button>
        </div>
        <p class="msg" id="accountMsg" role="status" style="margin-top:10px;"></p>
      `;

      document.getElementById("resetPassBtn")?.addEventListener("click", async () => {
        const msg = document.getElementById("accountMsg");
        try {
          await sendPasswordResetEmail(auth, currentUser.email);
          if (msg) msg.textContent = "Password reset link sent to " + currentUser.email;
        } catch (err) {
          if (msg) msg.textContent = err.message;
        }
      });

      document.getElementById("logoutBtn")?.addEventListener("click", async () => {
        await signOut(auth);
        box.style.display = "none";
      });
    };
  } else {
    accountLink.href = "login.html";
    accountLink.textContent = "LOG IN";
    accountLink.dataset.accountLink = "true";
    accountLink.onclick = null;
    box.style.display = "none";
  }
});
