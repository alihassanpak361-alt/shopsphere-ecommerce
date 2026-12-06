/* ============================================================
   04 - HOME PAGE  (#home)
   Big banner, perks, popular categories, best selling products.
   ============================================================ */

function Home({ add }) {
  const perks = ["🚚 Free shipping", "↩️ Easy returns", "🔒 Secure payment", "💬 24/7 support"];

  // Part 1: big banner
  const banner = html`
    <section class="hero">
      <div>
        <h1>Big Sale</h1>
        <div class="off">Up to 70% off</div>
        <p style=${{ maxWidth: 380, opacity: 0.85 }}>Headphones, watches and everyday tech at the lowest prices of the season.</p>
        <a class="btn" href="#shop">Shop now</a>
      </div>
      <div class="big" aria-hidden="true">🎧</div>
    </section>`;

  // Part 2: perks (free shipping, returns...)
  const perkBoxes = html`
    <div class="perks">
      ${perks.map((text) => html`<div class="perk" key=${text}>${text}</div>`)}
    </div>`;

  // Part 3: first 6 categories
  const categories = html`
    <div class="sec">
      <h2>Popular categories</h2>
      <a href="#categories">View all</a>
    </div>
    <div class="row c6">
      ${CATS.slice(0, 6).map(([name, icon]) => html`
        <a key=${name} class="cat" href="#shop"><span class="ic">${icon}</span>${name}</a>`)}
    </div>`;

  // Part 4: first 4 products
  const bestSelling = html`
    <div class="sec">
      <h2>Best selling products</h2>
      <a href="#shop">View all</a>
    </div>
    <div class="row c2 c4m">
      ${P.slice(0, 4).map((p) => html`<${ProductCard} key=${p.id} p=${p} add=${add}/>`)}
    </div>`;

  // Put all the parts together
  return html`
    <div class="container">
      ${banner}
      ${perkBoxes}
      ${categories}
      ${bestSelling}
    </div>`;
}
