const express = require("express"), path = require("path"), crypto = require("crypto");
const { load, save } = require("./db");

const PORT = process.env.PORT || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@shopsphere.com").toLowerCase();
const ADMIN_PASS = process.env.ADMIN_PASSWORD || "admin123";           // change via env in production
const SECRET = process.env.TOKEN_SECRET || crypto.randomBytes(32).toString("hex");

/* ---------- helpers ---------- */
const sha = s => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const mac = d => crypto.createHmac("sha256", SECRET).update(d).digest("base64url");
const sign = () => { const d = Buffer.from(JSON.stringify({ role: "admin", exp: Date.now() + 8 * 3600e3 })).toString("base64url"); return d + "." + mac(d); };
const verify = t => { const [d, s] = String(t).split("."); if (!d || !s || !same(mac(d), s)) return false; try { return JSON.parse(Buffer.from(d, "base64url")).exp > Date.now(); } catch (e) { return false; } };
const fail = (res, code, error) => res.status(code).json({ error });
const needAdmin = (req, res, next) => verify((req.headers.authorization || "").replace(/^Bearer /, "")) ? next() : fail(res, 401, "Please log in as admin.");
const tries = new Map(); // login rate limit: 5 attempts / 10 min / IP

const clean = b => {
  const n = String(b.n || "").trim(), p = Number(b.p), s = Number(b.s);
  if (!n || n.length > 80) return "Product name must be 1–80 characters.";
  if (!(p > 0 && p < 1e6)) return "Price must be above 0.";
  if (!Number.isInteger(s) || s < 0) return "Stock must be a whole number, 0 or more.";
  return { n, c: String(b.c || "Electronics").slice(0, 40), p: Math.round(p * 100) / 100, s, d: String(b.d || "").slice(0, 1000), e: String(b.e || "📦").slice(0, 8) };
};

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => { res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "same-origin" }); next(); });
app.use(express.json({ limit: "50kb" }));

/* ---------- auth ---------- */
app.post("/api/auth/login", (req, res) => {
  const ip = req.ip, t = tries.get(ip) || { n: 0, at: Date.now() };
  if (Date.now() - t.at > 600e3) { t.n = 0; t.at = Date.now(); }
  if (t.n >= 5) return fail(res, 429, "Too many attempts. Try again in 10 minutes.");
  const { email, password } = req.body || {};
  if (String(email || "").trim().toLowerCase() === ADMIN_EMAIL && same(password || "", ADMIN_PASS)) { tries.delete(ip); return res.json({ token: sign() }); }
  t.n++; tries.set(ip, t);
  fail(res, 401, "Email or password is incorrect. Check them and try again.");
});

/* ---------- products ---------- */
app.get("/api/products", (req, res) => res.json(load().products));
app.get("/api/products/:id", (req, res) => { const p = load().products.find(x => x.id === +req.params.id); p ? res.json(p) : fail(res, 404, "Product not found."); });
app.post("/api/products", needAdmin, (req, res) => {
  const db = load(), v = clean(req.body || {}); if (typeof v === "string") return fail(res, 400, v);
  const p = { ...v, id: Math.max(0, ...db.products.map(x => x.id)) + 1, b: "Generic", o: Math.round(v.p * 1.2 * 100) / 100, r: 4.5 };
  db.products.push(p); save(); res.status(201).json(p);
});
app.put("/api/products/:id", needAdmin, (req, res) => {
  const p = load().products.find(x => x.id === +req.params.id); if (!p) return fail(res, 404, "Product not found.");
  const v = clean(req.body || {}); if (typeof v === "string") return fail(res, 400, v);
  Object.assign(p, v); save(); res.json(p);
});
app.delete("/api/products/:id", needAdmin, (req, res) => {
  const db = load(), i = db.products.findIndex(x => x.id === +req.params.id); if (i < 0) return fail(res, 404, "Product not found.");
  db.products.splice(i, 1); save(); res.json({ ok: true });
});

/* ---------- orders ---------- */
const DEL = { std: 0, exp: 9.99 }, METHODS = ["Credit / Debit Card", "PayPal", "JazzCash", "Easypaisa"], STATUS = ["Pending", "Shipped", "Delivered"];
app.get("/api/my-orders", (req, res) => res.json(load().orders)); // demo: one shared customer (add user accounts later)
app.get("/api/orders", needAdmin, (req, res) => res.json(load().orders));
app.post("/api/orders", (req, res) => {
  const db = load(), b = req.body || {}, sh = b.shipping || {};
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) return fail(res, 400, "Your cart is empty.");
  if (!Object.hasOwn(DEL, b.delivery)) return fail(res, 400, "Choose a delivery method.");
  if (!METHODS.includes(b.method)) return fail(res, 400, "Choose a payment method.");
  if (!String(sh.name || "").trim() || !String(sh.address || "").trim()) return fail(res, 400, "Enter your shipping name and address.");
  const want = new Map(); // merge duplicate lines, then check stock
  for (const it of b.items) { const q = Number(it.q); if (!Number.isInteger(q) || q < 1 || q > 99) return fail(res, 400, "A cart item is invalid."); want.set(+it.id, (want.get(+it.id) || 0) + q); }
  const lines = [];
  for (const [id, q] of want) {
    const p = db.products.find(x => x.id === id);
    if (!p) return fail(res, 400, "A product in your cart no longer exists.");
    if (p.s < q) return fail(res, 409, `${p.n}: only ${p.s} left in stock.`);
    lines.push({ p, q });
  }
  lines.forEach(({ p, q }) => { p.s -= q; });
  const total = Math.round((lines.reduce((s, l) => s + l.p.p * l.q, 0) + DEL[b.delivery]) * 100) / 100; // price always computed on the server
  const f = k => String(sh[k] || "").slice(0, 120);
  const o = { id: "ORD" + (++db.seq), date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), total, status: "Pending", e: lines[0].p.e, method: b.method, dk: b.delivery,
    items: lines.map(l => ({ id: l.p.id, n: l.p.n, q: l.q, p: l.p.p })), shipping: { name: f("name"), phone: f("phone"), address: f("address"), city: f("city"), zip: f("zip") } };
  db.orders.unshift(o); save(); res.status(201).json(o);
});
app.patch("/api/orders/:id/status", needAdmin, (req, res) => {
  const o = load().orders.find(x => x.id === req.params.id); if (!o) return fail(res, 404, "Order not found.");
  if (!STATUS.includes((req.body || {}).status)) return fail(res, 400, "Status must be Pending, Shipped or Delivered.");
  o.status = req.body.status; save(); res.json(o);
});

/* ---------- settings ---------- */
app.get("/api/settings", (req, res) => res.json(load().settings));
app.put("/api/settings", needAdmin, (req, res) => {
  const b = req.body || {}, name = String(b.name || "").trim();
  if (!name || name.length > 60) return fail(res, 400, "Site name must be 1–60 characters.");
  const db = load(); db.settings = { name, cur: String(b.cur || "USD ($)").slice(0, 20), tz: String(b.tz || "UTC+0").slice(0, 30) }; save(); res.json(db.settings);
});

/* ---------- frontend + errors ---------- */
app.use("/api", (req, res) => fail(res, 404, "Not found."));
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.use((err, req, res, next) => fail(res, 400, "Invalid request."));
app.listen(PORT, () => console.log(`ShopSphere running at http://localhost:${PORT}  (admin: ${ADMIN_EMAIL})`));
