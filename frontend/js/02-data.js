/* ============================================================
   02 - DATA
   Fixed lists used on many pages: categories, products, delivery options.
   ============================================================ */

// Categories: [name, emoji]
const CATS = [
  ["Electronics", "💻"],
  ["Fashion", "👕"],
  ["Home & Living", "🛋️"],
  ["Beauty", "💄"],
  ["Sports", "⚽"],
  ["Books", "📚"],
  ["Toys", "🧸"],
  ["Groceries", "🛒"],
];

/* Products. This is the starting list; when the page opens it is replaced
   with the real list from the server (see 16-start.js).
   Short names used for every product (the same names the backend uses):
     id = number   n = name     c = category   b = brand
     p  = price    o = old price  e = emoji    r = rating (stars)
     s  = stock (only comes from the server) d = description (only from the server) */
const P = [
  { id: 1,  n: "iPhone 15",             c: "Electronics",   b: "Apple",   p: 999,   o: 1099,  e: "📱", r: 4.8 },
  { id: 2,  n: "MacBook Air",           c: "Electronics",   b: "Apple",   p: 1199,  o: 1299,  e: "💻", r: 4.9 },
  { id: 3,  n: "AirPods Pro",           c: "Electronics",   b: "Apple",   p: 249,   o: 279,   e: "🎧", r: 4.7 },
  { id: 4,  n: "Smart Watch Series 10", c: "Electronics",   b: "Samsung", p: 79.99, o: 99.99, e: "⌚", r: 4.6 },
  { id: 5,  n: "Sport Shoes",           c: "Sports",        b: "Nike",    p: 59.99, o: 79,    e: "👟", r: 4.5 },
  { id: 6,  n: "Leather Handbag",       c: "Fashion",       b: "Adidas",  p: 49,    o: 69,    e: "👜", r: 4.4 },
  { id: 7,  n: 'Smart TV 55"',          c: "Electronics",   b: "Samsung", p: 899,   o: 999,   e: "📺", r: 4.6 },
  { id: 8,  n: "Wireless Earbuds",      c: "Electronics",   b: "Samsung", p: 49.99, o: 64.99, e: "🎵", r: 4.3 },
  { id: 9,  n: "Armchair",              c: "Home & Living", b: "Samsung", p: 149,   o: 189,   e: "🪑", r: 4.2 },
  { id: 10, n: "Football",              c: "Sports",        b: "Adidas",  p: 24,    o: 30,    e: "⚽", r: 4.5 },
];

// Delivery options. p = delivery price
const DEL = {
  std: { n: "Standard Delivery", d: "3–5 business days", p: 0 },
  exp: { n: "Express Delivery",  d: "1–2 business days", p: 9.99 },
};

// Shows a number as money: 5 -> "$5.00"
const money = (value) => "$" + value.toFixed(2);

// Works out the cart totals: subtotal + delivery price = total
// cart = [{ id, q }]   dk = delivery key ("std" or "exp")
const calc = (cart, dk) => {
  const sub = cart.reduce((sum, item) => sum + P.find((x) => x.id === item.id).p * item.q, 0);
  const ship = DEL[dk].p;
  return { sub: sub, ship: ship, total: sub + ship };
};
