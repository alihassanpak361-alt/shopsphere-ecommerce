/* ============================================================
   09 - CHECKOUT PAGES
   #checkout      step 1: shipping address + delivery method
   #payment       step 2: payment method
   #confirmation  "Order placed successfully" page
   ============================================================ */


/* ---------- Steps : the 1-2-3 progress bar ----------
   s = current step (0 = Shipping, 1 = Payment, 2 = Review) */
const Steps = ({ s }) => html`
  <ol class="steps">
    ${["Shipping", "Payment", "Review"].map((label, i) => html`
      <li key=${label} class=${i < s ? "done" : i === s ? "cur" : ""}><b>${i < s ? "✓" : i + 1}</b>${label}</li>`)}
  </ol>`;


/* ---------- Summary : order summary box on the right ----------
   Lists every cart item and the subtotal, shipping and total.
   "children" is anything placed inside the box (for example a button). */
function Summary({ cart, dk, children }) {
  const t = calc(cart, dk);

  const lines = cart.map((line) => {
    const p = P.find((x) => x.id === line.id);
    return html`
      <div class="r" key=${line.id}>
        <span>${p.e} ${p.n} × ${line.q}</span>
        <span>${money(p.p * line.q)}</span>
      </div>`;
  });

  return html`
    <aside class="sum">
      <h3 style=${{ marginBottom: 8 }}>Order summary</h3>
      ${lines}
      <div class="r"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      <div class="r"><span>Shipping</span><span>${money(t.ship)}</span></div>
      <div class="r t"><span>Total</span><span>${money(t.total)}</span></div>
      ${children}
    </aside>`;
}


/* ---------- Guard : shown when someone opens checkout with an empty cart ---------- */
const Guard = () => html`
  <div class="container empty">
    <h2>Nothing to check out</h2>
    <p>Your cart is empty.</p>
    <a class="btn" href="#shop">Start shopping</a>
  </div>`;


/* ---------- Step 1: Checkout (shipping address + delivery) ----------
   ship = shipping details   dk = chosen delivery ("std" or "exp") */
function Checkout({ cart, ship, setShip, dk, setDk }) {
  if (!cart.length) return html`<${Guard}/>`;

  // One input field. key = name inside "ship", label = text above the box, type = input type
  const field = (key, label, type) => html`
    <label class="fld">${label}<input
      type=${type || "text"}
      required
      value=${ship[key]}
      onInput=${(e) => setShip({ ...ship, [key]: e.target.value })}
    /></label>`;

  // Go to the payment step when the form is submitted
  const goToPayment = (e) => {
    e.preventDefault();
    location.hash = "payment";
  };

  // The radio buttons: Standard / Express
  const deliveryOptions = Object.entries(DEL).map(([key, d]) => html`
    <label key=${key} class=${"opt " + (dk === key ? "on" : "")}>
      <input type="radio" name="del" checked=${dk === key} onChange=${() => setDk(key)}/>
      <span><b>${d.n}</b><br/><small>${d.d}</small></span>
      <b>${d.p ? money(d.p) : "Free"}</b>
    </label>`);

  const shippingPanel = html`
    <div class="panel">
      <h3>Shipping address</h3>
      <div class="grid2">${field("name", "Full name")}${field("phone", "Phone", "tel")}</div>
      ${field("address", "Street address")}
      <div class="grid2">${field("city", "City")}${field("zip", "Postal code")}</div>
    </div>`;

  const deliveryPanel = html`
    <div class="panel">
      <h3>Delivery method</h3>
      ${deliveryOptions}
    </div>`;

  return html`
    <div class="container">
      <${Steps} s=${0}/>
      <form class="cart" onSubmit=${goToPayment}>
        <div>
          ${shippingPanel}
          ${deliveryPanel}
        </div>
        <${Summary} cart=${cart} dk=${dk}>
          <button class="btn block" style=${{ marginTop: 12 }}>Continue to payment</button>
        </${Summary}>
      </form>
    </div>`;
}


/* ---------- Step 2: Payment ----------
   place(method) is called when the visitor pays. It sends the order to the server. */
function Payment({ cart, dk, place }) {
  if (!cart.length) return html`<${Guard}/>`;

  const [method, setMethod] = useState("Credit / Debit Card");
  const [card, setCard] = useState({ n: "", e: "", v: "" });   // n = number, e = expiry, v = CVV
  const [error, setError] = useState("");

  const t = calc(cart, dk);
  const isCard = method.startsWith("Credit");

  // Card number: keep only digits and add a space after every 4 digits
  const onCardNumber = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    setCard({ ...card, n: digits.replace(/(.{4})/g, "$1 ").trim() });
  };

  // CVV: digits only
  const onCvv = (e) => setCard({ ...card, v: e.target.value.replace(/\D/g, "") });

  // Pay button: check the card details first (only for card payments)
  const pay = (ev) => {
    ev.preventDefault();

    if (isCard) {
      if (card.n.replace(/\s/g, "").length !== 16) return setError("Enter a 16-digit card number.");
      if (!/^\d\d\s*\/\s*\d\d$/.test(card.e)) return setError("Enter expiry as MM / YY.");
      if (!/^\d{3,4}$/.test(card.v)) return setError("Enter the 3 or 4 digit CVV.");
    }

    setError("");
    place(method);
  };

  // Tabs: Card / PayPal / JazzCash / Easypaisa
  const methodTabs = ["Credit / Debit Card", "PayPal", "JazzCash", "Easypaisa"].map((name) => html`
    <button type="button" key=${name} role="tab" class=${method === name ? "on" : ""} onClick=${() => setMethod(name)}>${name}</button>`);

  // Card form (shown only when "Credit / Debit Card" is selected)
  const cardForm = html`
    <div style=${{ marginTop: 14 }}>
      <label class="fld">Card number<input
        inputMode="numeric"
        placeholder="1234 5678 9012 3456"
        maxLength="19"
        value=${card.n}
        onInput=${onCardNumber}
      /></label>
      <div class="grid2">
        <label class="fld">Expiry date<input
          placeholder="MM / YY"
          maxLength="7"
          value=${card.e}
          onInput=${(e) => setCard({ ...card, e: e.target.value })}
        /></label>
        <label class="fld">CVV<input
          inputMode="numeric"
          placeholder="123"
          maxLength="4"
          value=${card.v}
          onInput=${onCvv}
        /></label>
      </div>
      <label style=${{ display: "flex", gap: 8 }}><input type="checkbox"/> Save card</label>
    </div>`;

  // Short note for the other payment methods
  const otherNote = html`<p class="note">You will confirm the ${method} payment of ${money(t.total)} on the next step.</p>`;

  return html`
    <div class="container">
      <${Steps} s=${1}/>
      <form class="cart" onSubmit=${pay}>
        <div class="panel">
          <h3>Payment method</h3>
          <div class="tabs" role="tablist">${methodTabs}</div>
          ${isCard ? cardForm : otherNote}
          ${error && html`<p class="err" role="alert">${error}</p>`}
          <button class="btn block" style=${{ marginTop: 16 }}>Pay ${money(t.total)}</button>
          <p class="note">🔒 Secure and encrypted checkout (demo, no real payment).</p>
        </div>
        <${Summary} cart=${cart} dk=${dk}/>
      </form>
    </div>`;
}


/* ---------- Confirmation: "Order placed successfully!" ----------
   last = the order that was just placed */
function Confirmation({ last }) {
  if (!last) {
    return html`
      <div class="container empty">
        <h2>No recent order</h2>
        <a class="btn" href="#orders">View my orders</a>
      </div>`;
  }

  return html`
    <div class="container">
      <div class="panel conf">
        <div class="tick" aria-hidden="true">✓</div>
        <h1>Order placed successfully!</h1>
        <p>Your order <b>#${last.id}</b> has been placed.</p>
        <a class="btn" href="#orders">Track your order</a>
        <div class="det">
          <h3>Order details</h3>
          <div class="r"><span>Total amount</span><b>${money(last.total)}</b></div>
          <div class="r"><span>Payment method</span><b>${last.method}</b></div>
          <div class="r"><span>Delivery</span><b>${DEL[last.dk].n}</b></div>
        </div>
      </div>
    </div>`;
}
