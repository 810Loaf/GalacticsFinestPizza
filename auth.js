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

/* ---------- styles for the close (X) button ---------- */

function addStyles() {
  if (document.getElementById("accountStyles")) return;
  const style = document.createElement("style");
  style.id = "accountStyles";
  style.textContent = `
    #myAccountPanel { position: relative; }
    #myAccountPanel h2 { padding-right: 44px; }
    .account-close {
      position: absolute;
      top: 14px;
      right: 18px;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--paper-ink);
      font: 700 26px/1 var(--font-head);
      cursor: pointer;
    }
    .account-close:hover,
    .account-close:focus-visible {
      background: var(--red);
      color: #fff;
    }
  `;
  document.head.append(style);
}

/* ---------- account panel ---------- */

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

function closeBox(box) {
  box.style.display = "none";
}

function openBox(box, user) {
  box.innerHTML = `
    <button class="account-close" id="accountClose" type="button" aria-label="Close my account">×</button>
    <h2>MY ACCOUNT</h2>
    <p><strong>Email:</strong> <span id="accountEmail"></span></p>
    <p><strong>Password:</strong> •••••••• (hidden for security)</p>
    <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:16px;">
      <button class="btn mint-solid" id="resetPassBtn" type="button">Reset Password Email</button>
      <button class="btn red" id="logoutBtn" type="button">Log Out</button>
    </div>
    <p class="msg" id="accountMsg" role="status" style="margin-top:10px;"></p>
  `;

  document.getElementById("accountEmail").textContent = user.email;
  box.style.display = "block";

  document.getElementById("accountClose").addEventListener("click", () => closeBox(box));

  document.getElementById("resetPassBtn").addEventListener("click", async () => {
    const msg = document.getElementById("accountMsg");
    try {
      await sendPasswordResetEmail(auth, user.email);
      msg.textContent = "Password reset link sent to " + user.email;
    } catch (err) {
      msg.textContent = err.message;
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await signOut(auth);
    closeBox(box);
  });
}

/* press Escape to close the panel */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const box = document.getElementById("myAccountPanel");
  if (box) closeBox(box);
});

onAuthStateChanged(auth, (currentUser) => {
  addStyles();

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
      if (box.style.display === "block") closeBox(box);
      else openBox(box, currentUser);
    };
  } else {
    accountLink.href = "login.html";
    accountLink.textContent = "LOG IN";
    accountLink.dataset.accountLink = "true";
    accountLink.onclick = null;
    closeBox(box);
  }
});