// Tiny JSON-file database. Swap this file for MongoDB/PostgreSQL later; routes only use load() and save().
const fs = require("fs"), path = require("path");
const FILE = path.join(__dirname, "data", "db.json");
const mk = (id, n, c, b, p, o, e, r, s) => ({ id, n, c, b, p, o, e, r, s, d: `The ${n} is built for everyday use with great value and reliable quality.` });
const seed = () => ({
  seq: 123456,
  settings: { name: "ShopSphere", cur: "USD ($)", tz: "UTC+0" },
  products: [
    mk(1, "iPhone 15", "Electronics", "Apple", 999, 1099, "📱", 4.8, 40),
    mk(2, "MacBook Air", "Electronics", "Apple", 1199, 1299, "💻", 4.9, 25),
    mk(3, "AirPods Pro", "Electronics", "Apple", 249, 279, "🎧", 4.7, 80),
    mk(4, "Smart Watch Series 10", "Electronics", "Samsung", 79.99, 99.99, "⌚", 4.6, 120),
    mk(5, "Sport Shoes", "Sports", "Nike", 59.99, 79, "👟", 4.5, 200),
    mk(6, "Leather Handbag", "Fashion", "Adidas", 49, 69, "👜", 4.4, 15),
    mk(7, 'Smart TV 55"', "Electronics", "Samsung", 899, 999, "📺", 4.6, 12),
    mk(8, "Wireless Earbuds", "Electronics", "Samsung", 49.99, 64.99, "🎵", 4.3, 85),
    mk(9, "Armchair", "Home & Living", "Samsung", 149, 189, "🪑", 4.2, 0),
    mk(10, "Football", "Sports", "Adidas", 24, 30, "⚽", 4.5, 150)
  ],
  orders: [
    { id: "ORD123456", date: "Nov 24, 2026", total: 189.97, status: "Delivered", e: "⌚", method: "Credit / Debit Card", dk: "std", items: [] },
    { id: "ORD123455", date: "Nov 20, 2026", total: 79.99, status: "Shipped", e: "🎧", method: "PayPal", dk: "std", items: [] },
    { id: "ORD123454", date: "Nov 18, 2026", total: 129, status: "Delivered", e: "👟", method: "JazzCash", dk: "exp", items: [] }
  ]
});
let db;
function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE); // atomic write, no half-written file
}
function load() {
  if (db) return db;
  try { db = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { db = seed(); save(); }
  return db;
}
module.exports = { load, save };
