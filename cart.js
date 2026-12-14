const KEY = "gfp_cart";
const ORDER_KEY = "gfp_last_order";
const TAX_RATE = 0.042;
const MAX_QTY = 20;
const money = (n) => "$" + n.toFixed(2);

/* ---------- storage helpers ---------- */

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

/* ---------- cart ---------- */

export function getCart() {
  return read(KEY, []);
}

function saveCart(cart) {
  write(KEY, cart);
  updateCartBadge();
}

export function addToCart({ id, name, price, size = "Regular", qty = 1 }) {
  const cart = getCart();
  const existing = cart.find((i) => i.id === id && i.size === size);
  if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
  else cart.push({ id, name, price, size, qty });
  saveCart(cart);
  updateCartBadge({ animate: true });
}

export function clearCart() {
  saveCart([]);
}

/* ---------- cart icon badge + animation ---------- */

export function cartCount() {
  return getCart().reduce((n, i) => n + i.qty, 0);
}

export function updateCartBadge({ animate = false } = {}) {
  const link = document.querySelector("#nav .cart-link");
  if (!link) return;

  let badge = link.querySelector(".cart-badge");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "cart-badge";
    badge.setAttribute("aria-hidden", "true");
    link.append(badge);
  }

  const count = cartCount();
  badge.textContent = count > 99 ? "99+" : String(count);
  badge.hidden = count === 0;
  link.setAttribute("aria-label", `Cart, ${count} item${count === 1 ? "" : "s"}`);

  if (animate) {
    link.classList.remove("cart-bump");
    void link.offsetWidth; // restarts the animation if it's already playing
    link.classList.add("cart-bump");
  }
}

if (typeof document !== "undefined") {
  updateCartBadge();
  window.addEventListener("pageshow", () => updateCartBadge());
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) updateCartBadge();
  });
}

/* ---------- flying pizza + "added to cart" toast (menu page) ---------- */

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* Copies the picture, arcs it up to the cart icon, and resolves when it lands. */
export function flyToCart(sourceEl) {
  const target =
    document.querySelector("#nav .cart-link img") ||
    document.querySelector("#nav .cart-link");
  if (!sourceEl || !target || reducedMotion()) return Promise.resolve();

  const from = sourceEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || !to.width) return Promise.resolve();

  const clone = document.createElement("img");
  if (!clone.animate) return Promise.resolve();

  clone.src = sourceEl.currentSrc || sourceEl.src;
  clone.alt = "";
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    position: "fixed",
    left: from.left + "px",
    top: from.top + "px",
    width: from.width + "px",
    height: from.height + "px",
    objectFit: "contain",
    imageRendering: "pixelated",
    pointerEvents: "none",
    zIndex: "3000",
    transformOrigin: "center"
  });
  document.body.append(clone);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  const flight = clone.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      {
        transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 90}px) scale(0.55) rotate(180deg)`,
        opacity: 1,
        offset: 0.55
      },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(360deg)`, opacity: 0.9 }
    ],
    { duration: 850, easing: "ease-in", fill: "forwards" }
  );

  return flight.finished.catch(() => {}).then(() => clone.remove());
}

function ensureToastStyles() {
  if (document.getElementById("toastStyles")) return;
  const style = document.createElement("style");
  style.id = "toastStyles";
  style.textContent = `
    #toastHost {
      position: fixed;
      right: 20px;
      bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: min(360px, calc(100vw - 40px));
      padding: 10px 16px 10px 10px;
      border: 2px solid var(--mint);
      border-radius: 14px;
      background: var(--paper);
      color: var(--paper-ink);
      box-shadow: 4px 4px 0 var(--nav-on);
      font: 500 14px var(--font-body);
      pointer-events: auto;
      animation: toast-in 0.3s ease-out;
    }
    .toast img {
      flex: none;
      width: 40px;
      height: 40px;
      padding: 2px;
      border-radius: 8px;
      background: var(--tile);
      image-rendering: pixelated;
      object-fit: contain;
    }
    .toast-text { flex: 1; }
    .toast a {
      flex: none;
      color: var(--purple-dark);
      font-weight: 700;
      white-space: nowrap;
    }
    .toast-out { animation: toast-out 0.3s ease-in forwards; }
    @keyframes toast-in {
      from { opacity: 0; transform: translateX(120%); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes toast-out {
      from { opacity: 1; transform: none; }
      to   { opacity: 0; transform: translateX(120%); }
    }
    @media (prefers-reduced-motion: reduce) {
      .toast, .toast-out { animation: none; }
    }
  `;
  document.head.append(style);
}

export function showToast({ message = "", image = "" } = {}) {
  ensureToastStyles();

  let host = document.getElementById("toastHost");
  if (!host) {
    host = document.createElement("div");
    host.id = "toastHost";
    host.setAttribute("aria-live", "polite");
    document.body.append(host);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");

  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = "";
    toast.append(img);
  }

  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = message;

  const link = document.createElement("a");
  link.href = "checkout.html";
  link.textContent = "View cart";

  toast.append(text, link);
  host.append(toast);

  // keep at most 3 on screen
  while (host.children.length > 3) host.firstElementChild.remove();

  setTimeout(() => {
    toast.classList.add("toast-out");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ---------- last placed order (used by the tracking pages) ---------- */

export function getLastOrder() {
  return read(ORDER_KEY, null);
}

export function clearLastOrder() {
  try {
    localStorage.removeItem(ORDER_KEY);
  } catch {
    /* storage unavailable */
  }
}

/* ---------- totals ---------- */

export function calcTotals(items, deliveryFee = 0) {
  const empty = items.length === 0;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = empty ? 0 : deliveryFee;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + delivery + tax;
  return { subtotal, delivery, tax, total };
}

export { money };

/* ---------- place order hook ---------- */
/* Runs when the checkout/pickup form is submitted: saves a snapshot of the
   order for the tracking page, then empties the cart. */

let hooked = false;

function hookPlaceOrder(deliveryFee) {
  const form = document.getElementById("placeBtn")?.form;
  if (!form || hooked) return;
  hooked = true;

  form.addEventListener("submit", (e) => {
    const items = getCart();
    if (items.length === 0) {
      e.preventDefault();
      return;
    }

    const totals = calcTotals(items, deliveryFee);
    const details = Object.fromEntries(new FormData(form).entries());

    write(ORDER_KEY, {
      code: "GFP-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      type: deliveryFee > 0 ? "delivery" : "pickup",
      placedAt: Date.now(),
      items,
      ...totals,
      details
    });

    saveCart([]);
  });
}

/* ---------- render the cart on checkout / pickup ---------- */

function makeQtyButton(label, text, disabled, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "qty-btn";
  btn.textContent = text;
  btn.disabled = disabled;
  btn.setAttribute("aria-label", label);
  btn.addEventListener("click", onClick);
  return btn;
}

export function renderCart({ deliveryFee = 0 } = {}) {
  const list = document.getElementById("items");
  if (!list) return;

  hookPlaceOrder(deliveryFee);

  const cart = getCart();
  list.replaceChildren();

  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "line";

    const left = document.createElement("div");
    left.textContent = item.name;
    const small = document.createElement("small");
    small.textContent = item.size;
    left.append(small);

    const right = document.createElement("div");
    right.className = "item-right";

    // quantity stepper: [-] 2 [+]
    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const minus = makeQtyButton(
      `Decrease quantity of ${item.name}`,
      "−",
      item.qty <= 1,
      () => {
        item.qty = Math.max(1, item.qty - 1);
        saveCart(cart);
        renderCart({ deliveryFee });
      }
    );

    const count = document.createElement("span");
    count.className = "qty-count";
    count.setAttribute("aria-live", "polite");
    count.textContent = String(item.qty);

    const plus = makeQtyButton(
      `Increase quantity of ${item.name}`,
      "+",
      item.qty >= MAX_QTY,
      () => {
        item.qty = Math.min(MAX_QTY, item.qty + 1);
        saveCart(cart);
        renderCart({ deliveryFee });
      }
    );

    stepper.append(minus, count, plus);

    const price = document.createElement("span");
    price.textContent = money(item.price * item.qty);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${item.name}`);
    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart(cart);
      renderCart({ deliveryFee });
    });

    right.append(stepper, price, remove);
    row.append(left, right);
    list.append(row);
  });

  const empty = cart.length === 0;
  const { subtotal, delivery, tax, total } = calcTotals(cart, deliveryFee);

  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  set("subtotal", money(subtotal));
  set("delivery", money(delivery));
  set("tax", money(tax));
  set("total", money(total));
  set("chargeNote", `A total of ${total.toFixed(2)} will be charged`);

  const placeBtn = document.getElementById("placeBtn");
  if (placeBtn) {
    placeBtn.textContent = `PLACE ORDER - ${total.toFixed(2)}`;
    placeBtn.disabled = empty;
  }

  const emptyMsg = document.getElementById("emptyMsg");
  if (emptyMsg) emptyMsg.hidden = !empty;
}
