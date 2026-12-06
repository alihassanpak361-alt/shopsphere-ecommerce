/* ============================================================
   05 - CATEGORIES PAGE  (#categories)
   Category list on the left, a few products of the chosen category on the right.
   ============================================================ */

function Categories() {
  // which category is selected (0 = the first one)
  const [active, setActive] = useState(0);

  const categoryName = CATS[active][0];
  const productsInCategory = P.filter((p) => p.c === categoryName);

  // Left side: one button per category
  const categoryButtons = CATS.map(([name], index) => html`
    <button
      key=${name}
      class="btn out block"
      style=${{ marginBottom: 6, textAlign: "left", borderColor: active === index ? "var(--gold2)" : "" }}
      onClick=${() => setActive(index)}
    >${name}</button>`);

  // Right side: up to 3 products of the selected category
  const productTiles = productsInCategory.slice(0, 3).map((p) => html`
    <a key=${p.id} class="cat" href=${"#product-" + p.id}><span class="ic">${p.e}</span>${p.n}</a>`);

  // Message shown when the category has no products
  const emptyMessage = productsInCategory.length === 0 && html`
    <div class="empty" style=${{ gridColumn: "1/-1" }}>No products here yet. Browse all products instead.</div>`;

  return html`
    <div class="container">
      <div class="sec">
        <h2>All categories</h2>
        <a href="#shop">View all products</a>
      </div>

      <div class="shop">
        <nav class="filters" aria-label="Categories">${categoryButtons}</nav>

        <div>
          <h3 style=${{ marginBottom: 12 }}>${categoryName}</h3>
          <div class="row c2 c3">
            ${productTiles}
            ${emptyMessage}
          </div>
          <p><a class="btn" href="#shop">Browse all products</a></p>
        </div>
      </div>
    </div>`;
}
