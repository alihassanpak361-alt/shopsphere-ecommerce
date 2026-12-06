/* ============================================================
   01 - SETUP
   Basic tools used by every other file:
   React hooks, the "html" helper, the api() helper and the page router.
   ============================================================ */

// React hooks we use in the whole app
const { useState, useEffect, useMemo } = React;

// "html" lets us write HTML inside JavaScript (it comes from the htm library)
const html = htm.bind(React.createElement);


/* ---------- Admin login token ---------- */

// Reads the admin token saved in the browser (empty text if there is none)
const TOKEN = () => {
  try {
    return localStorage.getItem("tok") || "";
  } catch (e) {
    return "";
  }
};


/* ---------- api() : talks to the backend ----------
   Example: api("GET", "/products")
            api("POST", "/orders", { ...data })
   It adds the admin token automatically and throws an Error if the server says no. */
const api = async (method, url, body) => {
  const headers = { "Content-Type": "application/json" };

  // Send the admin token only if we have one
  if (TOKEN()) {
    headers.Authorization = "Bearer " + TOKEN();
  }

  const response = await fetch("/api" + url, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Try again.");
  }
  return data;
};


/* ---------- useHash() : which page are we on? ----------
   The page name is the part after # in the address bar
   (example: #shop -> "shop"). No # means "home".
   When the # changes, the page re-draws and scrolls to the top. */
const useHash = () => {
  const readHash = () => location.hash.slice(1) || "home";
  const [hash, setHash] = useState(readHash());

  useEffect(() => {
    const onChange = () => {
      setHash(readHash());
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);

  return hash;
};
