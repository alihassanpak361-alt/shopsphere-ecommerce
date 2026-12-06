/* ============================================================
   10 - MY ORDERS PAGE  (#orders)
   Tabs (All / Pending / Shipped / Delivered) and the order rows.
   ============================================================ */

function Orders({ orders }) {
  const [filter, setFilter] = useState("All");   // selected tab
  const [openId, setOpenId] = useState(null);    // order whose details are open

  // Orders of the selected tab
  const shown = orders.filter((o) => filter === "All" || o.status === filter);

  // Tabs
  const tabs = ["All", "Pending", "Shipped", "Delivered"].map((name) => html`
    <button key=${name} role="tab" class=${filter === name ? "on" : ""} onClick=${() => setFilter(name)}>${name === "All" ? "All orders" : name}</button>`);

  // One row for one order
  const orderRow = (o) => {
    const isOpen = openId === o.id;
    return html`
      <div class="item ord" key=${o.id}>
        <div class="ic">${o.e}</div>
        <div>
          <b>#${o.id}</b><br/>
          <small>${o.date} · ${money(o.total)}</small>
          ${isOpen && html`<p class="note">Status: ${o.status}. ${o.method ? "Paid with " + o.method + "." : "Paid online."} Thanks for shopping with us.</p>`}
        </div>
        <div style=${{ textAlign: "right" }}>
          <${Pill} s=${o.status}/><br/>
          <button class="link" onClick=${() => setOpenId(isOpen ? null : o.id)}>${isOpen ? "Hide details" : "View details"}</button>
        </div>
      </div>`;
  };

  return html`
    <div class="container">
      <div class="sec"><h2>My orders</h2></div>
      <div class="tabs" role="tablist">${tabs}</div>
      <div style=${{ marginTop: 14 }}>
        ${shown.length ? shown.map(orderRow) : html`<div class="empty">No ${filter.toLowerCase()} orders yet.</div>`}
      </div>
    </div>`;
}
