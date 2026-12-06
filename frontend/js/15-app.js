/* ============================================================
   15 - APP  (the main component)
   Keeps the shared information (cart, orders, shipping details, messages),
   shows the header + footer and picks which page to show.
   Page = text after # in the address bar:
     #shop -> Shop,  #product-3 -> Product 3,  #admin-orders -> Admin
   ============================================================ */

function App() {
  const hash = useHash();   // current page text, example: "shop" or "product-3"

  // Reads saved data from the browser (used for the cart)
  const loadSaved = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  };

  // ----- information shared by many pages -----
  const [cart, setCart] = useState(() => loadSaved("cart", []));   // [{ id, q }]
  const [orders, setOrders] = useState([]);                        // customer's orders
  const [last, setLast] = useState(null);                          // order just placed
  const [toast, setToast] = useState("");                          // small message at the bottom
  const [ship, setShip] = useState({
    name: "John Doe",
    phone: "+1 234 567 8900",
    address: "123 Main Street",
    city: "New York, NY",
    zip: "10001",
  });
  const [dk, setDk] = useState("std");                             // delivery: "std" or "exp"

  // Save the cart in the browser every time it changes
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  const [admin, setAdmin] = useState(() => !!TOKEN());             // true when admin is logged in
  const [, refresh] = useState(0);                                 // changing this redraws the page

  // Load the customer's orders from the server every time the page changes
  useEffect(() => {
    api("GET", "/my-orders").then(setOrders).catch(() => {});
  }, [hash]);

  // Shows a small message for a few milliseconds
  const showToast = (message, milliseconds) => {
    setToast(message);
    setTimeout(() => setToast(""), milliseconds);
  };

  // Add a product to the cart (if it is already there, only increase the quantity)
  // silent = true -> do not show the "added to cart" message
  const add = (p, quantity, silent) => {
    setCart((current) =>
      current.some((x) => x.id === p.id)
        ? current.map((x) => (x.id === p.id ? { ...x, q: x.q + quantity } : x))
        : [...current, { id: p.id, q: quantity }]
    );
    if (!silent) showToast(p.n + " added to cart", 1800);
  };

  // Place the order: send it to the server, then show the confirmation page
  const place = async (method) => {
    try {
      const order = await api("POST", "/orders", { items: cart, delivery: dk, method: method, shipping: ship });
      setOrders((list) => [order, ...list]);
      setLast(order);
      setCart([]);

      // Stock changed on the server, so load the product list again
      api("GET", "/products")
        .then((list) => {
          P.splice(0, P.length, ...list);
          refresh((x) => x + 1);
        })
        .catch(() => {});

      location.hash = "confirmation";
    } catch (e) {
      showToast(e.message, 3000);
    }
  };

  // Total number of items in the cart (shown on the cart button)
  const cartCount = cart.reduce((sum, line) => sum + line.q, 0);

  // "product-3" -> page = "product", arg = "3"
  const [page, arg] = hash.split("-");

  // ----- Admin pages have their own layout -----
  if (page === "admin") {
    return html`<${Admin} route=${hash.slice(6) || "login"} admin=${admin} setAdmin=${setAdmin} tick=${() => refresh((x) => x + 1)}/>`;
  }

  // ----- Store pages: page name -> what to show (anything else shows Home) -----
  const pages = {
    categories: html`<${Categories}/>`,
    shop: html`<${Shop} add=${add}/>`,
    product: html`<${Product} id=${arg || 4} add=${add} key=${arg}/>`,
    cart: html`<${Cart} cart=${cart} setCart=${setCart}/>`,
    checkout: html`<${Checkout} cart=${cart} ship=${ship} setShip=${setShip} dk=${dk} setDk=${setDk}/>`,
    payment: html`<${Payment} cart=${cart} dk=${dk} place=${place}/>`,
    confirmation: html`<${Confirmation} last=${last}/>`,
    orders: html`<${Orders} orders=${orders}/>`,
    dashboard: html`<${Dashboard} orders=${orders}/>`,
  };

  // Top menu: [page name, text shown]
  const menu = [
    ["home", "Home"],
    ["categories", "Categories"],
    ["shop", "Shop"],
    ["orders", "Orders"],
    ["dashboard", "Account"],
  ];

  const menuLinks = menu.map(([key, label]) => html`
    <a key=${key} href=${"#" + key} class=${page === key ? "on" : ""}>${label}</a>`);

  // Header search box: pressing Enter opens the shop page
  const openShop = (e) => {
    e.preventDefault();
    location.hash = "shop";
  };

  const header = html`
    <header>
      <div class="container nav">
        <a class="logo" href="#home">ShopSphere</a>
        <form class="search" onSubmit=${openShop}>
          <input aria-label="Search" placeholder="Search products"/>
          <button aria-label="Search">🔍</button>
        </form>
        <nav class="navlinks">${menuLinks}</nav>
        <a class="cartbtn" href="#cart">🛒 Cart (${cartCount})</a>
      </div>
    </header>`;

  const footer = html`
    <footer>© 2026 ShopSphere · <a href="#admin-login" style=${{ textDecoration: "underline" }}>Admin</a></footer>`;

  return html`
    <div>
      ${header}
      <main>${pages[page] || html`<${Home} add=${add}/>`}</main>
      ${footer}
      ${toast && html`<div class="toast" role="status">${toast}</div>`}
    </div>`;
}
