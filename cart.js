const KEY = "gfp_cart";
const ORDER_KEY = "gfp_last_order";
const TAX_RATE = 0.042;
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
  if (existing) existing.qty += qty;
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
    left.textContent = `${item.name} x${item.qty}`;
    const small = document.createElement("small");
    small.textContent = item.size;
    left.append(small);

    const right = document.createElement("div");
    right.className = "item-right";

    const price = document.createElement("span");
    price.textContent = money(item.price * item.qty);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "remove-btn";
    btn.textContent = "Remove";
    btn.setAttribute("aria-label", `Remove ${item.name}`);
    btn.addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart(cart);
      renderCart({ deliveryFee });
    });

    right.append(price, btn);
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
