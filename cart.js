/* CART QUANTITY +/- BUTTONS */
.panel .item-right {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.qty-btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--paper-ink);
  border-radius: 50%;
  background: #fff;
  color: var(--paper-ink);
  font: 700 18px/1 var(--font-body);
  cursor: pointer;
}

.qty-btn:hover:not(:disabled),
.qty-btn:focus-visible:not(:disabled) {
  border-color: var(--purple-dark);
  background: var(--purple-dark);
  color: #fff;
}

.qty-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty-count {
  min-width: 24px;
  text-align: center;
  font-size: 16px;
}
