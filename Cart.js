//Shopping cart

const KEY = "gfp_cart";
const TAX_RATE = 0.042;
const money = (n) => "$" + n.toFixed(2);

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    /* storage unavailable */
  }
}

export function addToCart({ id, name, price, size = "Regular", qty = 1 }) {
  const cart = getCart();
  const existing = cart.find((i) => i.id === id && i.size === size);
  if (existing) existing.qty += qty;
  else cart.push({ id, name, price, size, qty });
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}

export function renderCart({ deliveryFee = 0 } = {}) {
  const list = document.getElementById("items");
  if (!list) return;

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
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = empty ? 0 : deliveryFee;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + delivery + tax;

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