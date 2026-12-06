/* ============================================================
   SERVER - starts the website.
   Run:  npm start   ->  http://localhost:3000

   Files:
     config.js            settings (port, admin login, secret)
     auth.js              admin login tokens
     helpers.js           small shared functions
     db.js                the JSON-file database
     routes/auth.js       POST /api/auth/login
     routes/products.js   /api/products
     routes/orders.js     /api/orders, /api/my-orders
     routes/settings.js   /api/settings
   ============================================================ */

const express = require("express");
const path = require("path");

const { PORT, ADMIN_EMAIL } = require("./config");
const { fail } = require("./helpers");

const app = express();
app.disable("x-powered-by");   // do not tell everyone we use Express


/* ---------- Security headers on every response ---------- */
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "same-origin",
  });
  next();
});

// Read JSON sent by the browser (maximum 50kb)
app.use(express.json({ limit: "50kb" }));


/* ---------- API routes ---------- */
require("./routes/auth")(app);
require("./routes/products")(app);
require("./routes/orders")(app);
require("./routes/settings")(app);

// Any other /api address does not exist
app.use("/api", (req, res) => fail(res, 404, "Not found."));


/* ---------- The website (frontend folder) ---------- */
app.use(express.static(path.join(__dirname, "..", "frontend")));


/* ---------- Errors (for example broken JSON) ---------- */
app.use((err, req, res, next) => fail(res, 400, "Invalid request."));


app.listen(PORT, () => console.log(`ShopSphere running at http://localhost:${PORT}  (admin: ${ADMIN_EMAIL})`));
