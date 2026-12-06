/* ============================================================
   11 - CUSTOMER DASHBOARD  (#dashboard)
   Sidebar, 3 stat boxes and the 3 latest orders.
   (The customer is a fixed demo user: John Doe.)
   ============================================================ */

function Dashboard({ orders }) {
  // Total money spent in all orders
  const spent = orders.reduce((sum, o) => sum + o.total, 0);

  // [emoji, value, label] for each stat box
  const stats = [
    ["📦", orders.length, "Total orders"],
    ["♡", 2, "Wishlist"],
    ["💰", money(spent), "Total spent"],
  ];

  // Left sidebar
  const sidebar = html`
    <aside class="side">
      <div class="av">👤</div>
      <b>John Doe</b>
      <small>john@example.com</small>
      <a class="on" href="#dashboard">Dashboard</a>
      <a href="#orders">My orders</a>
      <a href="#checkout">Addresses</a>
      <a href="#cart">Cart</a>
      <a href="#shop">Continue shopping</a>
    </aside>`;

  // 3 stat boxes
  const statBoxes = stats.map(([icon, value, label]) => html`
    <div class="stat" key=${label}><span>${icon}</span><b>${value}</b><small>${label}</small></div>`);

  // The 3 latest orders
  const recentOrders = orders.slice(0, 3).map((o) => html`
    <div class="item ord" key=${o.id}>
      <div class="ic">${o.e}</div>
      <div><b>#${o.id}</b><br/><small>${o.date}</small></div>
      <div style=${{ textAlign: "right" }}><b>${money(o.total)}</b><br/><${Pill} s=${o.status}/></div>
    </div>`);

  return html`
    <div class="container dash">
      ${sidebar}
      <div>
        <h2>Welcome back, John!</h2>
        <div class="row c3" style=${{ margin: "16px 0" }}>${statBoxes}</div>
        <div class="sec">
          <h2 style=${{ fontSize: "1.2rem" }}>Recent orders</h2>
          <a href="#orders">View all</a>
        </div>
        ${recentOrders}
      </div>
    </div>`;
}
