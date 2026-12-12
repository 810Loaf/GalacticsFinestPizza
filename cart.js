/* Cart icon badge + add-to-cart animation */
.cart-badge {
  position: absolute;
  top: -10px;
  right: -12px;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border: 2px solid var(--bg);
  border-radius: 999px;
  background: #e3172b;
  color: #fff;
  font: 700 12px/18px var(--font-mono);
  text-align: center;
  pointer-events: none;
}

@keyframes cart-shake {
  0%   { transform: rotate(0) scale(1); }
  20%  { transform: rotate(-14deg) scale(1.25); }
  40%  { transform: rotate(12deg) scale(1.3); }
  60%  { transform: rotate(-8deg) scale(1.15); }
  80%  { transform: rotate(4deg) scale(1.1); }
  100% { transform: rotate(0) scale(1); }
}

@keyframes badge-pop {
  0%   { transform: scale(1); }
  40%  { transform: scale(1.6); }
  70%  { transform: scale(0.9); }
  100% { transform: scale(1); }
}

#nav .cart-link.cart-bump img {
  transform-origin: 50% 60%;
  animation: cart-shake 0.6s ease;
}

#nav .cart-link.cart-bump .cart-badge {
  animation: badge-pop 0.5s ease;
}

@media (prefers-reduced-motion: reduce) {
  #nav .cart-link.cart-bump img,
  #nav .cart-link.cart-bump .cart-badge {
    animation: none;
  }
}
