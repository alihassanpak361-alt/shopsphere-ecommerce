/* ============================================================
   03 - SHARED COMPONENTS
   Small pieces that are used on more than one page.
   ============================================================ */

/* ---------- Stars : "★★★★☆ 4.5" ---------- */
const Stars = ({ r }) => html`
  <span class="stars" aria-label=${r + " out of 5"}>
    ${"★".repeat(Math.round(r))}${"☆".repeat(5 - Math.round(r))}
    <span style=${{ color: "var(--mute)", marginLeft: 6 }}>${r}</span>
  </span>`;


/* ---------- ProductCard : one product box in a list ----------
   p = the product, add = function that adds it to the cart */
function ProductCard({ p, add }) {
  return html`
    <div class="card">
      <a href=${"#product-" + p.id} class="img" aria-label=${p.n}>${p.e}</a>
      <div class="body">
        <h3><a href=${"#product-" + p.id}>${p.n}</a></h3>
        <${Stars} r=${p.r}/>
        <div>
          <span class="price">${money(p.p)}</span>
          <span class="old">${money(p.o)}</span>
        </div>
        <button class="btn" onClick=${() => add(p, 1)}>Add to cart</button>
      </div>
    </div>`;
}


/* ---------- Pill : colored order status (Pending / Shipped / Delivered) ---------- */
const Pill = ({ s }) => html`<span class=${"pill " + s.toLowerCase()}>${s}</span>`;
