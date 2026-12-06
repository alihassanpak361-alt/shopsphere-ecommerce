/* ============================================================
   14 - ADMIN PAGES
   ADash (dashboard), AProducts (product list), AForm (add/edit product),
   AOrders (manage orders), ASettings (site settings).
   ============================================================ */


/* ---------- Helpers used by several admin pages ---------- */

// Stock of a product (50 if the server did not send it)
const stk = (p) => p.s ?? 50;

// Colored stock label: Out of stock / Low stock / In stock
const StockPill = ({ p }) => {
  const stock = stk(p);
  const color = stock === 0 ? "out" : stock < 20 ? "" : "delivered";
  const text = stock === 0 ? "Out of stock" : stock < 20 ? "Low stock" : "In stock";
  return html`<span class=${"pill " + color}>${text}</span>`;
};

// Orders table. If you pass a function as child, it adds an "Action" column.
// Example:  <${OTable} list=${orders}>${(order) => html`...`}</${OTable}>
const OTable = ({ list, children }) => html`
  <div class="tw">
    <table class="tbl">
      <thead>
        <tr><th>Order</th><th>Date</th><th>Amount</th><th>Status</th>${children && html`<th>Action</th>`}</tr>
      </thead>
      <tbody>
        ${list.map((o) => html`
          <tr key=${o.id}>
            <td>#${o.id}</td>
            <td>${o.date}</td>
            <td>${money(o.total)}</td>
            <td><${Pill} s=${o.status}/></td>
            ${children && html`<td>${children(o)}</td>`}
          </tr>`)}
      </tbody>
    </table>
  </div>`;


/* ---------- ADash : admin dashboard (#admin-dashboard) ---------- */
function ADash({ orders }) {
  const sales = orders.reduce((sum, o) => sum + o.total, 0);

  // Numbers of the small line chart (one point every 50 units to the right)
  const points = [30, 45, 38, 60, 52, 78, 90];

  // [emoji, value, label] for each stat box
  const stats = [
    ["💰", money(sales), "Total sales"],
    ["🧾", orders.length, "Total orders"],
    ["📦", P.length, "Products"],
    ["👥", "1,248", "Customers"],
  ];

  const statBoxes = stats.map(([icon, value, label]) => html`
    <div class="stat" key=${label}><span>${icon}</span><b>${value}</b><small>${label}</small></div>`);

  // The line chart is a small SVG picture
  const lineChart = html`
    <svg viewBox="0 0 300 100" style=${{ width: "100%", height: 160 }} role="img" aria-label="Sales trend rising over the month">
      <polyline
        fill="none"
        stroke="var(--gold2)"
        stroke-width="3"
        points=${points.map((v, i) => i * 50 + "," + (100 - v)).join(" ")}
      />
      ${points.map((v, i) => html`<circle key=${i} cx=${i * 50} cy=${100 - v} r="3" fill="var(--gold)"/>`)}
    </svg>`;

  return html`
    <div>
      <h2>Dashboard</h2>
      <div class="row c2 c4m" style=${{ margin: "16px 0" }}>${statBoxes}</div>
      <div class="panel">
        <h3>Sales overview (this month)</h3>
        ${lineChart}
      </div>
      <div class="panel">
        <h3>Recent orders</h3>
        <${OTable} list=${orders.slice(0, 3)}/>
      </div>
    </div>`;
}


/* ---------- AProducts : product list (#admin-products) ----------
   Search, edit link and delete button (asks "Confirm delete" first). */
function AProducts({ tick, say }) {
  const [search, setSearch] = useState("");
  const [sureId, setSureId] = useState(null);   // product waiting for "Confirm delete"

  const shown = P.filter((p) => p.n.toLowerCase().includes(search.toLowerCase()));

  // First click: ask to confirm. Second click: delete on the server and in the list.
  const deleteProduct = async (id) => {
    if (sureId !== id) return setSureId(id);
    try {
      await api("DELETE", "/products/" + id);
      P.splice(P.findIndex((p) => p.id === id), 1);
      tick();
      setSureId(null);
      say("Product deleted");
    } catch (x) {
      say(x.message);
    }
  };

  const rows = shown.map((p) => html`
    <tr key=${p.id}>
      <td>${p.e} ${p.n}</td>
      <td>${money(p.p)}</td>
      <td>${stk(p)}</td>
      <td><${StockPill} p=${p}/></td>
      <td><a class="link" href=${"#admin-product-" + p.id}>Edit</a> <button class="link" style=${{ color: "#c0392b" }} onClick=${() => deleteProduct(p.id)}>${sureId === p.id ? "Confirm delete" : "Delete"}</button></td>
    </tr>`);

  return html`
    <div>
      <div class="tools">
        <h2>Manage products</h2>
        <a class="btn" href="#admin-product">Add product</a>
      </div>

      <input
        type="search"
        class="asearch"
        placeholder="Search products"
        aria-label="Search products"
        value=${search}
        onInput=${(e) => setSearch(e.target.value)}
      />

      <div class="panel tw">
        <table class="tbl">
          <thead>
            <tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        ${!shown.length && html`<div class="empty">No products match. Clear the search or add a product.</div>`}
      </div>
    </div>`;
}


/* ---------- AForm : add / edit a product (#admin-product or #admin-product-3) ----------
   id = product id when editing, nothing when adding a new product. */
function AForm({ id, tick }) {
  const editing = P.find((p) => p.id === +id);   // the product being edited (or undefined)

  // Form values. Field names: n = name, c = category, p = price, s = stock, d = description, e = emoji
  const [form, setForm] = useState(
    editing
      ? { n: editing.n, c: editing.c, p: editing.p, s: stk(editing), d: editing.d || "", e: editing.e }
      : { n: "", c: "Electronics", p: "", s: 100, d: "", e: "📦" }
  );
  const [error, setError] = useState("");

  // Returns a function that saves what the visitor types into form[key]
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Save button
  const save = async (ev) => {
    ev.preventDefault();

    // Check the form first
    if (!form.n.trim()) return setError("Enter a product name.");
    if (!(+form.p > 0)) return setError("Enter a price above 0.");

    // The data we send to the server
    const data = {
      n: form.n.trim(),
      c: form.c,
      p: +form.p,
      s: Math.max(0, Math.floor(+form.s || 0)),
      d: form.d,
      e: form.e,
    };

    try {
      // Editing -> PUT (update). Adding -> POST (create).
      const saved = editing
        ? await api("PUT", "/products/" + editing.id, data)
        : await api("POST", "/products", data);

      // Keep our local product list in sync with the server
      if (editing) Object.assign(editing, saved);
      else P.push(saved);

      tick();
      location.hash = "admin-products";
    } catch (x) {
      setError(x.message);
    }
  };

  const categoryOptions = CATS.map(([name]) => html`<option key=${name}>${name}</option>`);
  const iconOptions = ["📦", "🎧", "📱", "💻", "⌚", "👟", "👜", "📺", "🪑", "⚽", "📚", "🧸"]
    .map((icon) => html`<option key=${icon}>${icon}</option>`);

  return html`
    <form class="panel" style=${{ maxWidth: 640 }} onSubmit=${save}>
      <h2 style=${{ marginBottom: 12 }}>${editing ? "Edit product" : "Add product"}</h2>

      <label class="fld">Product name<input value=${form.n} onInput=${set("n")} placeholder="Wireless headphones"/></label>

      <div class="grid2">
        <label class="fld">Category<select style=${{ width: "100%", marginTop: 4 }} value=${form.c} onChange=${set("c")}>${categoryOptions}</select></label>
        <label class="fld">Icon<select style=${{ width: "100%", marginTop: 4 }} value=${form.e} onChange=${set("e")}>${iconOptions}</select></label>
      </div>

      <div class="grid2">
        <label class="fld">Price ($)<input type="number" step="0.01" min="0" value=${form.p} onInput=${set("p")}/></label>
        <label class="fld">Stock<input type="number" min="0" value=${form.s} onInput=${set("s")}/></label>
      </div>

      <label class="fld">Description<textarea
        rows="4"
        value=${form.d}
        onInput=${set("d")}
        style=${{ width: "100%", marginTop: 4, padding: 10, border: "1px solid var(--line)", borderRadius: 8, background: "var(--bg)", color: "var(--ink)", font: "inherit" }}
      /></label>

      ${error && html`<p class="err" role="alert">${error}</p>`}

      <div style=${{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <a class="btn out" href="#admin-products">Cancel</a>
        <button class="btn">Save product</button>
      </div>
    </form>`;
}


/* ---------- AOrders : manage orders (#admin-orders) ----------
   Tabs to filter and a dropdown to change the status of each order. */
function AOrders({ orders, setOrd, say }) {
  const [filter, setFilter] = useState("All");
  const shown = orders.filter((o) => filter === "All" || o.status === filter);

  // Admin picked a new status in the dropdown: save it on the server, then update the list
  const changeStatus = async (order, newStatus) => {
    try {
      const updated = await api("PATCH", "/orders/" + order.id + "/status", { status: newStatus });
      setOrd((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      say("Order #" + order.id + " marked " + updated.status);
    } catch (x) {
      say(x.message);
    }
  };

  const tabs = ["All", "Pending", "Shipped", "Delivered"].map((name) => html`
    <button key=${name} role="tab" class=${filter === name ? "on" : ""} onClick=${() => setFilter(name)}>${name}</button>`);

  // The "Action" column: status dropdown
  const statusDropdown = (o) => html`
    <select aria-label=${"Status for " + o.id} value=${o.status} onChange=${(e) => changeStatus(o, e.target.value)}>
      ${["Pending", "Shipped", "Delivered"].map((s) => html`<option key=${s}>${s}</option>`)}
    </select>`;

  return html`
    <div>
      <h2>Manage orders</h2>
      <div class="tabs" role="tablist">${tabs}</div>
      <div class="panel tw" style=${{ marginTop: 14 }}>
        ${shown.length
          ? html`<${OTable} list=${shown}>${statusDropdown}</${OTable}>`
          : html`<div class="empty">No ${filter.toLowerCase()} orders.</div>`}
      </div>
    </div>`;
}


/* ---------- ASettings : site settings (#admin-settings) ---------- */
function ASettings({ say }) {
  // name = site name, cur = currency, tz = time zone
  const [settings, setSettings] = useState({ name: "", cur: "USD ($)", tz: "UTC+0" });

  // Load the saved settings from the server when the page opens
  useEffect(() => {
    api("GET", "/settings").then(setSettings).catch(() => {});
  }, []);

  // Save button
  const save = async (e) => {
    e.preventDefault();
    try {
      setSettings(await api("PUT", "/settings", settings));
      say("Settings saved");
    } catch (x) {
      say(x.message);
    }
  };

  const currencyOptions = ["USD ($)", "PKR (Rs)", "EUR (€)", "GBP (£)"].map((c) => html`<option key=${c}>${c}</option>`);
  const timeZoneOptions = ["UTC+0", "UTC+5 (Pakistan)", "UTC+1", "UTC-5"].map((c) => html`<option key=${c}>${c}</option>`);

  return html`
    <form class="panel" style=${{ maxWidth: 560 }} onSubmit=${save}>
      <h2 style=${{ marginBottom: 12 }}>Site settings</h2>

      <label class="fld">Site name<input value=${settings.name} onInput=${(e) => setSettings({ ...settings, name: e.target.value })}/></label>

      <div class="grid2">
        <label class="fld">Currency<select style=${{ width: "100%", marginTop: 4 }} value=${settings.cur} onChange=${(e) => setSettings({ ...settings, cur: e.target.value })}>${currencyOptions}</select></label>
        <label class="fld">Time zone<select style=${{ width: "100%", marginTop: 4 }} value=${settings.tz} onChange=${(e) => setSettings({ ...settings, tz: e.target.value })}>${timeZoneOptions}</select></label>
      </div>

      <button class="btn">Save changes</button>
    </form>`;
}
