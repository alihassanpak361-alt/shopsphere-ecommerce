/* ============================================================
   CONFIG - settings of the server.
   You can change them without editing code, using environment variables:
     PORT, ADMIN_EMAIL, ADMIN_PASSWORD, TOKEN_SECRET
   ============================================================ */

const crypto = require("crypto");

module.exports = {
  // Port number the website runs on (http://localhost:3000)
  PORT: process.env.PORT || 3000,

  // Admin login details. Change them before using the site for real!
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || "admin@shopsphere.com").toLowerCase(),
  ADMIN_PASS: process.env.ADMIN_PASSWORD || "admin123",

  // Secret used to sign login tokens. If you do not set one, a new random
  // secret is made every time the server starts (admins must log in again).
  SECRET: process.env.TOKEN_SECRET || crypto.randomBytes(32).toString("hex"),
};
