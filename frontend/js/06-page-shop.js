/* ============================================================
   06 - SHOP PAGE  (#shop)
   Search, category/brand/price filters, sorting and the product list.
   ============================================================ */

function Shop({ add }) {
  // ----- what the visitor chose -----
  const [search, setSearch] = useState("");   // search text
  const [cats, setCats] = useState([]);       // ticked categories
  const [brands, setBrands] = useState([]);   // ticked brands
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sort, setSort] = useState("def");    // "def" | "lo" | "hi"

  // Tick / untick a checkbox: adds the value to the list or removes it
  const toggle = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  // ----- the products that match the filters -----
  const list = useMemo(() => {
    let result = P.filter((p) => {
      const nameMatches = p.n.toLowerCase().includes(search.toLowerCase());
      const categoryMatches = !cats.length || cats.includes(p.c);
      const brandMatches = !brands.length || brands.includes(p.b);
      const priceMatches = p.p <= maxPrice;
      return nameMatches && categoryMatches && brandMatches && priceMatches;
    });

    if (sort === "lo") result = [...result].sort((a, b) => a.p - b.p);   // cheapest first
    if (sort === "hi") result = [...result].sort((a, b) => b.p - a.p);   // most expensive first
    return result;
  }, [search, cats, brands, maxPrice, sort]);

  // ----- left side: filters -----
  const categoryChecks = ["Electronics", "Fashion", "Home & Living", "Sports"].map((c) => html`
    <label key=${c}>
      <input type="checkbox" checked=${cats.includes(c)} onChange=${() => toggle(cats, setCats, c)}/>${c}
    </label>`);

  const brandChecks = ["Apple", "Samsung", "Nike", "Adidas"].map((c) => html`
    <label key=${c}>
      <input type="checkbox" checked=${brands.includes(c)} onChange=${() => toggle(brands, setBrands, c)}/>${c}
    </label>`);

  const filters = html`
    <aside class="filters">
      <h3>Search</h3>
      <input
        type="search"
        placeholder="Search products"
        value=${search}
        onInput=${(e) => setSearch(e.target.value)}
        style=${{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid var(--line)" }}
      />

      <h3>Category</h3>
      ${categoryChecks}

      <h3>Max price: ${money(maxPrice)}</h3>
      <input
        type="range" min="20" max="2000" step="10"
        value=${maxPrice}
        onInput=${(e) => setMaxPrice(+e.target.value)}
        style=${{ width: "100%" }}
      />

      <h3>Brands</h3>
      ${brandChecks}
    </aside>`;

  // ----- right side: count, sort box and products -----
  const toolsBar = html`
    <div class="tools">
      <span>${list.length} products</span>
      <label>Sort by <select value=${sort} onChange=${(e) => setSort(e.target.value)}>
        <option value="def">Default</option>
        <option value="lo">Price: low to high</option>
        <option value="hi">Price: high to low</option>
      </select></label>
    </div>`;

  const productList = list.length
    ? html`<div class="row c2 c3">${list.map((p) => html`<${ProductCard} key=${p.id} p=${p} add=${add}/>`)}</div>`
    : html`<div class="empty">No products match these filters. Clear a filter to see more.</div>`;

  return html`
    <div class="container">
      <div class="sec"><h2>Shop all products</h2></div>
      <div class="shop">
        ${filters}
        <div>
          ${toolsBar}
          ${productList}
        </div>
      </div>
    </div>`;
}
