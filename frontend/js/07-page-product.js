/* ============================================================
   07 - PRODUCT PAGE  (#product-3  = product with id 3)
   Big picture, price, color, quantity, Add to cart, tabs.
   ============================================================ */

function Product({ id, add }) {
  // The product with this id. If it is not found, show product number 4.
  const p = P.find((x) => x.id === +id) || P[3];

  // ----- what the visitor chose -----
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("Description");
  const [color, setColor] = useState(0);        // selected color circle
  const [thumb, setThumb] = useState(0);        // selected thumbnail

  const colors = ["#111", "#1a56db", "#e5e7eb"];

  // Text shown under each tab
  const tabText = {
    Description: `The ${p.n} is designed for a smarter and healthier lifestyle, with advanced features and all-day battery.`,
    Reviews: `${p.r} average from 2,560 reviews. Buyers praise build quality and value.`,
    Shipping: "Free standard shipping in 3–5 business days. Express in 1–2 days for $9.99.",
  };

  // Discount in percent, e.g. 10
  const discount = Math.round((1 - p.p / p.o) * 100);

  // ----- small pieces of the page -----

  // 4 small pictures under the big one
  const thumbButtons = [0, 1, 2, 3].map((i) => html`
    <button
      key=${i}
      class=${thumb === i ? "on" : ""}
      aria-label=${"Image " + (i + 1)}
      onClick=${() => setThumb(i)}
    >${p.e}</button>`);

  // Color circles
  const colorButtons = colors.map((c, i) => html`
    <button
      key=${c}
      class=${color === i ? "on" : ""}
      style=${{ background: c }}
      aria-label=${"Color " + (i + 1)}
      onClick=${() => setColor(i)}
    />`);

  // Quantity box:  [ - ] 1 [ + ]
  const quantityBox = html`
    <span class="qty">
      <button aria-label="Decrease" onClick=${() => setQuantity(Math.max(1, quantity - 1))}>−</button>
      <span>${quantity}</span>
      <button aria-label="Increase" onClick=${() => setQuantity(quantity + 1)}>+</button>
    </span>`;

  // Tab buttons: Description / Reviews / Shipping
  const tabButtons = Object.keys(tabText).map((name) => html`
    <button key=${name} role="tab" class=${tab === name ? "on" : ""} onClick=${() => setTab(name)}>${name}</button>`);

  const reviewCount = html`<span style=${{ color: "var(--mute)" }}>(2,560 reviews)</span>`;

  // ----- the page -----
  return html`
    <div class="container">
      <div class="crumb"><a href="#home">Home</a> / <a href="#shop">Shop</a> / ${p.n}</div>

      <div class="pd">

        <div class="gal">
          <div class="main" aria-label=${p.n}>${p.e}</div>
          <div class="thumbs">${thumbButtons}</div>
        </div>

        <div>
          <h1 style=${{ fontSize: "2rem" }}>${p.n}</h1>
          <p><${Stars} r=${p.r}/> ${reviewCount}</p>

          <p style=${{ fontSize: "1.8rem", margin: "8px 0" }}>
            <b>${money(p.p)}</b>
            <span class="old">${money(p.o)}</span>
            <span class="badge">${discount}% OFF</span>
          </p>

          <p style=${{ color: "var(--ok)", fontWeight: 600, margin: "4px 0" }}>✔ In stock · ✔ Free shipping</p>

          <div class="sw" style=${{ margin: "14px 0" }}><b>Color</b>${colorButtons}</div>

          <div style=${{ margin: "14px 0" }}><b>Quantity </b> ${quantityBox}</div>

          <button class="btn block" onClick=${() => add(p, quantity)}>Add to cart</button>
          <a class="btn alt block" style=${{ marginTop: 10 }} href="#cart" onClick=${() => add(p, quantity, true)}>Buy now</a>

          <div class="tabs" role="tablist">${tabButtons}</div>
          <p>${tabText[tab]}</p>
        </div>

      </div>
    </div>`;
}
