/* ==========================================================
   Shows products from data.js on the page.
   You normally don't need to edit this file.
   ========================================================== */

(function () {
  const root = document.body.dataset.root || "";

  function discount(p) {
    const n = s => Number(String(s).replace(/[^0-9]/g, ""));
    if (!p.priceOld) return "";
    const pct = Math.round((1 - n(p.price) / n(p.priceOld)) * 100);
    return pct > 0 ? `<span class="badge">−${pct}%</span>` : "";
  }

  function stars(p) {
    return `<span class="stars" aria-label="Rated ${p.rating} out of 5">★★★★★</span>
            <span>${p.rating.toFixed(1)}</span><span class="dot">·</span><span>${p.sold} sold</span>`;
  }

  function card(p) {
    const url = `${root}product.html?id=${p.id}`;
    return `
      <article class="product-card">
        <a href="${url}" class="product-thumb">
          <img src="${root}${p.imageSmall}" alt="${p.name}" width="800" height="449" loading="lazy">
          ${discount(p)}
        </a>
        <div class="product-body">
          <p class="eyebrow">${p.category}</p>
          <h3><a href="${url}">${p.name}</a></h3>
          <p class="rating">${stars(p)}</p>
          <p class="price"><strong>${p.price}</strong>${p.priceOld ? `<s>${p.priceOld}</s>` : ""}</p>
          <a class="btn btn-ghost btn-block" href="${url}">View details</a>
        </div>
      </article>`;
  }

  function fill(id, list) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = list.length
      ? `<div class="product-grid">${list.map(card).join("")}</div>`
      : `<div class="placeholder">Coming soon</div>`;
  }

  fill("featured-products", PRODUCTS.filter(p => p.featured));
  fill("all-products", PRODUCTS);

  /* Product detail page */
  const detail = document.getElementById("product-detail");
  if (detail) {
    const id = new URLSearchParams(location.search).get("id");
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) {
      detail.innerHTML = `<div class="container page-head"><h1>Product not found</h1>
        <div class="btn-row"><a class="btn btn-primary" href="products.html">See all products</a></div></div>`;
      return;
    }
    document.title = `${p.name} | ${SITE.name}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = p.short;

    const list = items => `<ul class="check-list">${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
    const icon = (name) => `<img class="btn-icon" src="assets/icons/${name}.svg" alt="" width="28" height="28">`;
    const kofi = p.kofi
      ? `<a class="btn btn-ghost btn-block btn-buy" href="${p.kofi}" target="_blank" rel="noopener">${icon("kofi")}<span>Buy on Ko-fi${p.priceUsd ? " · " + p.priceUsd : ""}<small>International • USD</small></span></a>`
      : `<span class="btn btn-ghost btn-block btn-buy is-disabled">${icon("kofi")}<span>Buy on Ko-fi<small>International • USD · coming soon</small></span></span>`;

    detail.innerHTML = `
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="products.html">Products</a> / <span>${p.category}</span></nav>
        <div class="product-layout">
          <div class="product-media">
            <img src="${p.image}" alt="${p.name}" width="1600" height="897">
            ${discount(p)}
          </div>
          <div class="product-info">
            <p class="eyebrow">${p.category}</p>
            <h1>${p.name}</h1>
            <p class="rating">${stars(p)}</p>
            <p class="price price-lg"><strong>${p.price}</strong>${p.priceOld ? `<s>${p.priceOld}</s>` : ""}</p>
            <div class="buy">
              <a class="btn btn-primary btn-block btn-buy" href="${p.trakteer}" target="_blank" rel="noopener">${icon("trakteer")}<span>Buy on Trakteer<small>Local (Indonesia) • IDR</small></span></a>
              ${kofi}
            </div>
            <p class="muted small">Instant digital download. <a href="supports.html#setup" class="underline">How to install</a></p>
          </div>
        </div>

        <div class="product-sections">
          <section>
            <h2>Description</h2>
            ${p.description.map(t => `<p>${t}</p>`).join("")}
            ${p.warning ? `<p class="notice">⚠ ${p.warning}</p>` : ""}
          </section>
          <section>
            <h2>What's Included</h2>
            ${list(p.whatYouGet)}
          </section>
          <section>
            <h2>Compatibility</h2>
            ${list(p.compatibility)}
          </section>
        </div>
      </div>`;
  }
})();
