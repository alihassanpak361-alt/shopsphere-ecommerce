/* ============================================================
   13 - ADMIN LAYOUT  (#admin-...)
   The admin frame: left menu + the selected admin page.
   Admin pages: dashboard, products, product (add/edit), orders, settings.
   ============================================================ */

// Admin menu: [page name, text shown]
const AN = [
  ["dashboard", "Dashboard"],
  ["products", "Products"],
  ["orders", "Orders"],
  ["settings", "Settings"],
];

// Removes the admin token from the browser
const clearToken = () => {
  try {
    localStorage.removeItem("tok");
  } catch (e) {}
};

/* route = text after "admin-" in the address bar (example: "products", "product-3")
   admin = true when logged in   tick = redraw the page after the product list changed */
function Admin({ route, admin, setAdmin, tick }) {
  const [toast, setToast] = useState("");
  const [allOrders, setAllOrders] = useState([]);

  // Small message at the bottom of the screen (disappears after 1.8 seconds)
  const say = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 1800);
  };

  // When logged in, load all orders from the server.
  // If the server refuses (token expired), log out.
  useEffect(() => {
    if (admin) {
      api("GET", "/orders")
        .then(setAllOrders)
        .catch(() => {
          clearToken();
          setAdmin(false);
        });
    }
  }, [admin, route]);

  // Not logged in -> show the login page
  if (route === "login" || !admin) {
    return html`<${AdminLogin} setAdmin=${setAdmin}/>`;
  }

  // "product-3" -> page = "product", id = "3"
  const [page, id] = route.split("-");

  // Choose which admin page to show
  let body;
  if (page === "products") body = html`<${AProducts} tick=${tick} say=${say}/>`;
  else if (page === "product") body = html`<${AForm} id=${id} tick=${tick} key=${id}/>`;
  else if (page === "orders") body = html`<${AOrders} orders=${allOrders} setOrd=${setAllOrders} say=${say}/>`;
  else if (page === "settings") body = html`<${ASettings} say=${say}/>`;
  else body = html`<${ADash} orders=${allOrders}/>`;

  // Menu links (the Products link stays highlighted on the add/edit page too)
  const menuLinks = AN.map(([key, label]) => html`
    <a key=${key} href=${"#admin-" + key} class=${page === key || (key === "products" && page === "product") ? "on" : ""}>${label}</a>`);

  const logOut = () => {
    clearToken();
    setAdmin(false);
    location.hash = "admin-login";
  };

  return html`
    <div class="adm">
      <aside class="aside">
        <div class="logo">ShopSphere Admin</div>
        ${menuLinks}
        <a href="#home">View store</a>
        <button class="link" style=${{ color: "#d9a521", textAlign: "left", padding: "9px 12px" }} onClick=${logOut}>Log out</button>
      </aside>
      <main class="amain">${body}</main>
      ${toast && html`<div class="toast" role="status">${toast}</div>`}
    </div>`;
}
