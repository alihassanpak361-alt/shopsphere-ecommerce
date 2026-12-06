/* ============================================================
   AUTH - admin login tokens.
   After a correct login the server gives the admin a signed token.
   The token is sent with every admin request (Authorization: Bearer ...).
   Token format:  <data>.<signature>   (the signature cannot be faked without SECRET)
   ============================================================ */

const crypto = require("crypto");
const { SECRET } = require("./config");
const { fail } = require("./helpers");

// Turns any text into a fixed-size hash (so two texts can be compared safely)
const sha = (text) => crypto.createHash("sha256").update(String(text)).digest();

// Compares two texts in a way that does not leak timing information
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

// Makes the signature of some data
const mac = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");

// Makes a new admin token that is valid for 8 hours
const sign = () => {
  const payload = { role: "admin", exp: Date.now() + 8 * 60 * 60 * 1000 };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return data + "." + mac(data);
};

// Checks a token: true only if the signature is correct and it has not expired
const verify = (token) => {
  const [data, signature] = String(token).split(".");
  if (!data || !signature || !same(mac(data), signature)) return false;

  try {
    return JSON.parse(Buffer.from(data, "base64url").toString()).exp > Date.now();
  } catch (e) {
    return false;
  }
};

// Put this in front of a route to allow admins only
const needAdmin = (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  return verify(token) ? next() : fail(res, 401, "Please log in as admin.");
};

module.exports = { same, sign, needAdmin };
