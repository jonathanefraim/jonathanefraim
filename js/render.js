/* ==========================================================
   Shows products from data.js on the page.
   You normally don't need to edit this file.
   ========================================================== */

(function () {
  const root = document.body.dataset.root || "";

  /* Currency: IDR or USD. Remembered on this device.
     First visit: Indonesian browsers see IDR, others see USD. */
  const saved = localStorage.getItem("currency");
  let currency = saved || ((navigator.language || "").toLowerCase().startsWith("id") ? "IDR" : "USD");

  function num(s) {
    return Number(String(s).replace(/[^0-9.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
  }

  function discount(now, old) {
    if (!old) return "";
    const pct = Math.round((1 - num(now) / num(old)) * 100);
    return pct > 0 ? `<span class="badge">−${pct}%</span>` : "";
  }

  function onePrice(cur, now, old) {
    if (!now) return "";
    return `<span class="price-row" data-cur="${cur}"><strong>${now}</strong>${old ? `<s>${old}</s>` : ""}${discount(now, old)}</span>`;
  }

  function price(p, big) {
    const hasUsd = !!p.priceUsd;
    const toggle = hasUsd ? `
      <div class="cur-toggle" role="group" aria-label="Currency">
        <button type="button" data-set-cur="IDR">IDR</button>
        <button type="button" data-set-cur="USD">USD</button>
      </div>` : "";
    return `${toggle}<p class="price${big ? " price-lg" : ""}${hasUsd ? "" : " idr-only"}">
      ${onePrice("IDR", p.price, p.priceOld)}${onePrice("USD", p.priceUsd, p.priceOldUsd)}</p>`;
  }

  function applyCurrency() {
    document.documentElement.dataset.currency = currency;
    document.querySelectorAll("[data-set-cur]").forEach(b =>
      b.setAttribute("aria-pressed", b.dataset.setCur === currency));
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-set-cur]");
    if (!b) return;
    // Click on either side flips the currency (works like one on/off switch)
    currency = currency === "IDR" ? "USD" : "IDR";
    localStorage.setItem("currency", currency);
    applyCurrency();
  });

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
        </a>
        <div class="product-body">
          <p class="eyebrow">${p.category}</p>
          <h3><a href="${url}">${p.name}</a></h3>
          <p class="rating">${stars(p)}</p>
          ${price(p)}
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

  /* Free assets */
  function assetCard(a) {
    const meta = [a.format, a.size].filter(Boolean).join(" · ");
    return `
      <article class="product-card">
        <a href="${a.download}" class="product-thumb" target="_blank" rel="noopener">
          <img src="${root}${a.imageSmall}" alt="${a.name}" width="800" height="450" loading="lazy">
        </a>
        <div class="product-body">
          <p class="eyebrow">Free${meta ? " · " + meta : ""}</p>
          <h3>${a.name}</h3>
          <p class="muted" style="margin-top:8px">${a.description}</p>
          <a class="btn-download" href="${a.download}" target="_blank" rel="noopener">↓ Download free</a>
        </div>
      </article>`;
  }
  function fillAssets(id, list) {
    const el = document.getElementById(id);
    if (!el || typeof FREE_ASSETS === "undefined") return;
    el.innerHTML = list.length
      ? `<div class="product-grid">${list.map(assetCard).join("")}</div>`
      : `<div class="placeholder">Coming soon</div>`;
  }
  fillAssets("all-assets", FREE_ASSETS);
  fillAssets("featured-assets", FREE_ASSETS.filter(a => a.featured));

  /* Tools */
  function toolCard(t) {
    return `
      <article class="product-card">
        <a href="${root}${t.url}" class="product-thumb">
          <img src="${root}${t.imageSmall}" alt="${t.name}" width="800" height="450" loading="lazy">
        </a>
        <div class="product-body">
          <p class="eyebrow">Free tool</p>
          <h3>${t.name}</h3>
          <p class="muted" style="margin-top:8px">${t.description}</p>
          <a class="btn btn-primary btn-block" href="${root}${t.url}">Open ${t.name} →</a>
        </div>
      </article>`;
  }
  function fillTools(id, list) {
    const el = document.getElementById(id);
    if (!el || typeof TOOLS === "undefined") return;
    el.innerHTML = list.length
      ? `<div class="product-grid">${list.map(toolCard).join("")}</div>`
      : `<div class="placeholder">Coming soon</div>`;
  }
  fillTools("all-tools", TOOLS);
  fillTools("featured-tools", TOOLS.filter(t => t.featured));

  /* FAQ (Supports page: <div id="faq-list">) */
  function faqHtml(items) {
    return `<div class="faq">${items.map(f => `
      <details><summary>${f.q}</summary><p>${f.a}</p></details>`).join("")}</div>`;
  }
  const faqEl = document.getElementById("faq-list");
  if (faqEl && typeof FAQ !== "undefined") faqEl.innerHTML = faqHtml(FAQ);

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
    const icon = (name) => `<img class="btn-icon" src="assets/icons/${name}.svg" alt="" width="20" height="20">`;
    const buyBtn = (brand, url, label, sub) => url
      ? `<a class="btn-buy buy-${brand}" href="${url}" target="_blank" rel="noopener">
           <span class="buy-title">${icon(brand)}${label}</span><small>${sub}</small></a>`
      : `<span class="btn-buy buy-${brand} is-disabled">
           <span class="buy-title">${icon(brand)}${label}</span><small>Coming soon</small></span>`;

    detail.innerHTML = `
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="products.html">Products</a> / <span>${p.category}</span></nav>
        <div class="product-layout">
          <div class="product-media">
            <img src="${p.image}" alt="${p.name}" width="1600" height="897">
          </div>
          <div class="product-info">
            <p class="eyebrow">${p.category}</p>
            <h1>${p.name}</h1>
            <p class="rating">${stars(p)}</p>
            ${price(p, true)}
            <div class="buy">
              ${buyBtn("trakteer", p.trakteer, "Buy on Trakteer", "Local (Indonesia) • IDR")}
              ${buyBtn("kofi", p.kofi, "Buy on Ko-fi", "International • USD")}
            </div>
            <p class="muted small">Instant digital download. <a href="supports.html#setup" class="underline">How to install</a></p>
          </div>
        </div>

        <div class="product-sections">
          <section>
            <h2>Description</h2>
            ${p.description.map(t => `<p>${t}</p>`).join("")}
            ${p.highlights ? `<ul class="check-list" style="margin-top:20px">${p.highlights.map(i => `<li>${i}</li>`).join("")}</ul>` : ""}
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

        ${p.beforeAfter ? `
        <section class="product-extra">
          <h2>Before &amp; after</h2>
          <figure class="before-after">
            <img src="${p.beforeAfter}" alt="Apple Log footage before and after ${p.name}" width="936" height="674" loading="lazy">
            <figcaption><span>Each photo: left side = Apple Log (before), right side = with the LUT (after)</span></figcaption>
          </figure>
        </section>` : ""}

        <section class="product-extra">
          <h2>How to use</h2>
          <ol class="mini-steps">
            <li><strong>Download</strong> the .cube file from the Google Drive link and save it to the Files app.</li>
            <li><strong>Open Blackmagic Camera</strong> and set Color Space to Apple Log - HDR.</li>
            <li><strong>Import the LUT</strong>: in LUTs Manager tap Import LUTs, pick the .cube file from Files, then turn on Record LUT to Clip.</li>
            <li><strong>Record</strong> and your footage gets the retro film look.</li>
          </ol>
          <a class="btn btn-ghost" href="supports.html#setup" style="margin-top:24px">Full guide with pictures →</a>
        </section>

        ${typeof FAQ !== "undefined" ? `
        <section class="product-extra">
          <h2>FAQ</h2>
          ${faqHtml(FAQ.slice(0, 5))}
          <a class="link-arrow underline" href="supports.html#help" style="display:inline-block;margin-top:20px">More questions →</a>
        </section>` : ""}
      </div>`;
  }
  applyCurrency();
})();
