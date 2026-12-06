/* ============================================================
   12 - ADMIN LOGIN  (#admin-login)
   Admin types email + password. The server gives back a token
   which we keep in the browser (localStorage "tok").
   ============================================================ */

function AdminLogin({ setAdmin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Log in button
  const logIn = async (ev) => {
    ev.preventDefault();
    try {
      const result = await api("POST", "/auth/login", { email: email, password: password });
      localStorage.setItem("tok", result.token);   // remember that we are logged in
      setAdmin(true);
      location.hash = "admin-dashboard";
    } catch (x) {
      setError(x.message);                         // example: "Email or password is incorrect..."
    }
  };

  return html`
    <div class="alogin">
      <form class="panel" onSubmit=${logIn}>
        <div class="tick" style=${{ background: "var(--gold)" }} aria-hidden="true">🛍</div>
        <h2 style=${{ textAlign: "center", marginBottom: 4 }}>Admin login</h2>
        <p class="note" style=${{ textAlign: "center" }}>Enter your credentials</p>

        <label class="fld">Email address<input
          type="email"
          required
          value=${email}
          onInput=${(x) => setEmail(x.target.value)}
        /></label>
        <label class="fld">Password<input
          type="password"
          required
          value=${password}
          onInput=${(x) => setPassword(x.target.value)}
        /></label>

        ${error && html`<p class="err" role="alert">${error}</p>`}
        <button class="btn block">Log in</button>
        <p class="note" style=${{ textAlign: "center" }}>Demo: admin@shopsphere.com / admin123</p>
        <p style=${{ textAlign: "center" }}><a class="link" href="#home">Back to store</a></p>
      </form>
    </div>`;
}
