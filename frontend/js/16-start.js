/* ============================================================
   16 - START
   Runs last. Loads the real product list from the server,
   then shows the app inside <div id="root"> (see index.html).
   If the server cannot be reached, the starting list in 02-data.js is used.
   ============================================================ */

api("GET", "/products")
  .then((list) => P.splice(0, P.length, ...list))   // replace the starting list with the server list
  .catch(() => {})                                  // server not reachable: keep the starting list
  .finally(() => ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`));
