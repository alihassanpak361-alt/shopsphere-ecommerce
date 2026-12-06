/* ============================================================
   HELPERS - small functions used by many files.
   ============================================================ */

// Sends an error to the browser as JSON.
// Example: fail(res, 404, "Product not found.")  ->  { "error": "Product not found." }
const fail = (res, code, error) => res.status(code).json({ error: error });

module.exports = { fail };
