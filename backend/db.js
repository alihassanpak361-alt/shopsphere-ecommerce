/* ============================================================
   DB - a tiny database that stores everything in one JSON file
   (backend/data/db.json, created automatically on first run).

   The rest of the code only uses two functions:
     load()  -> gives the data  { seq, settings, products, orders }
     save()  -> writes the data to the file
   To use MongoDB / PostgreSQL later, replace only this file.
   ============================================================ */

const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "data", "db.json");

// Short helper to build a product (a shorter way to write the list below).
// Fields: id, n = name, c = category, b = brand, p = price, o = old price,
//         e = emoji, r = rating, s = stock, d = description
const mk = (id, n, c, b, p, o, e, r, s) => ({
  id, n, c, b, p, o, e, r, s,
  d: `The ${n} is built for everyday use with great value and reliable quality.`,
});

// Starting data. Used only the first time, when db.json does not exist yet.
const seed = () => ({
  seq: 123456,   // last order number
  settings: { name: "ShopSphere", cur: "USD ($)", tz: "UTC+0" },
  products: [
    mk(1,  "iPhone 15",             "Electronics",   "Apple",   999,   1099,  "📱", 4.8, 40),
    mk(2,  "MacBook Air",           "Electronics",   "Apple",   1199,  1299,  "💻", 4.9, 25),
    mk(3,  "AirPods Pro",           "Electronics",   "Apple",   249,   279,   "🎧", 4.7, 80),
    mk(4,  "Smart Watch Series 10", "Electronics",   "Samsung", 79.99, 99.99, "⌚", 4.6, 120),
    mk(5,  "Sport Shoes",           "Sports",        "Nike",    59.99, 79,    "👟", 4.5, 200),
    mk(6,  "Leather Handbag",       "Fashion",       "Adidas",  49,    69,    "👜", 4.4, 15),
    mk(7,  'Smart TV 55"',          "Electronics",   "Samsung", 899,   999,   "📺", 4.6, 12),
    mk(8,  "Wireless Earbuds",      "Electronics",   "Samsung", 49.99, 64.99, "🎵", 4.3, 85),
    mk(9,  "Armchair",              "Home & Living", "Samsung", 149,   189,   "🪑", 4.2, 0),
    mk(10, "Football",              "Sports",        "Adidas",  24,    30,    "⚽", 4.5, 150),
  ],
  orders: [
    { id: "ORD123456", date: "Nov 24, 2026", total: 189.97, status: "Delivered", e: "⌚", method: "Credit / Debit Card", dk: "std", items: [] },
    { id: "ORD123455", date: "Nov 20, 2026", total: 79.99,  status: "Shipped",   e: "🎧", method: "PayPal",              dk: "std", items: [] },
    { id: "ORD123454", date: "Nov 18, 2026", total: 129,    status: "Delivered", e: "👟", method: "JazzCash",            dk: "exp", items: [] },
  ],
});

let db;   // the data, kept in memory

// Writes the data to the file
function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });

  // Write to a temporary file first, then rename it.
  // This way the real file is never left half-written.
  const tmp = FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}

// Gives the data. Reads the file the first time; makes it from the seed if there is no file.
function load() {
  if (db) return db;
  try {
    db = JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch (e) {
    db = seed();
    save();
  }
  return db;
}

module.exports = { load, save };
