/* ============================================================
   08 - CART PAGE  (#cart)
   List of items, change quantity, remove, order summary.
   cart = [{ id: productId, q: quantity }]
   ============================================================ */

function Cart({ cart, setCart }) {
  // Add the full product info to each cart line
  const items = cart.map((line) => ({ ...line, p: P.find((x) => x.id === line.id) }));

  // Subtotal = price x quantity of every line
  const subtotal = items.reduce((sum, item) => sum + item.p.p * item.q, 0);

  // Change quantity of one line (change = +1 or -1, never below 1)
  const changeQuantity = (id, change) => {
    setCart(cart.map((line) => (line.id === id ? { ...line, q: Math.max(1, line.q + change) } : line)));
  };

  // Remove one line from the cart
  const removeItem = (id) => setCart(cart.filter((line) => line.id !== id));

  // Empty cart message
  if (!items.length) {
    return html`
      <div class="container empty">
        <h2>Your cart is empty</h2>
        <p>Add something you like and it will show up here.</p>
        <a class="btn" href="#shop">Start shopping</a>
      </div>`;
  }

  // One row per item
  const itemRows = items.map((item) => html`
    <div class="item" key=${item.id}>
      <div class="ic">${item.p.e}</div>
      <div>
        <b>${item.p.n}</b>
        <div class="price">${money(item.p.p)}</div>
        <button
          class="btn out"
          style=${{ padding: "3px 10px", marginTop: 6, fontSize: ".8rem" }}
          onClick=${() => removeItem(item.id)}
        >Remove</button>
      </div>
      <span class="qty">
        <button aria-label="Decrease" onClick=${() => changeQuantity(item.id, -1)}>−</button>
        <span>${item.q}</span>
        <button aria-label="Increase" onClick=${() => changeQuantity(item.id, 1)}>+</button>
      </span>
    </div>`);

  // Order summary box on the right
  const summary = html`
    <div class="sum">
      <h3 style=${{ marginBottom: 8 }}>Order summary</h3>
      <div class="r"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div class="r"><span>Shipping</span><span>$0.00</span></div>
      <div class="r t"><span>Total</span><span>${money(subtotal)}</span></div>
      <a class="btn block" style=${{ marginTop: 12 }} href="#checkout">Proceed to checkout</a>
      <a class="btn out block" style=${{ marginTop: 8 }} href="#shop">Continue shopping</a>
    </div>`;

  return html`
    <div class="container">
      <div class="sec"><h2>Shopping cart</h2></div>
      <div class="cart">
        <div>${itemRows}</div>
        ${summary}
      </div>
    </div>`;
}
