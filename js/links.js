/* Builds the Links (link in bio) page from data.js. */
(function () {
  const products = PRODUCTS.filter(p => p.featured);
  const icon = n => `<img class="btn-icon" src="assets/icons/${n}.svg" alt="" width="22" height="22">`;
  const mini = (brand, url, label, sub) => url
    ? `<a class="btn-buy buy-${brand}" href="${url}" target="_blank" rel="noopener">${icon(brand)}<span class="buy-title">${label}<small>${sub}</small></span></a>`
    : `<span class="btn-buy buy-${brand} is-disabled">${icon(brand)}<span class="buy-title">${label}<small>Coming soon</small></span></span>`;

  const products_html = products.map(p => `
    <div class="link-item link-product">
      <a class="link-main" href="product.html?id=${p.id}">
        <span class="link-thumb"><img src="${p.imageSmall}" alt="" width="96" height="54" loading="lazy">${p.tag ? `<span class="ribbon">${p.tag}</span>` : ""}</span>
        <span><strong>${p.name}</strong><small>View details</small></span>
        <span class="arrow" aria-hidden="true">→</span>
      </a>
      <div class="buy buy-mini">
        ${mini("trakteer", p.trakteer, "Buy on Trakteer", "Local (Indonesia) • IDR")}
        ${mini("kofi", p.kofi, "Buy on Ko-fi", "International • USD")}
      </div>
    </div>`).join("");

  const assets_html = FREE_ASSETS.filter(a => a.featured).map(a => `
    <div class="link-item link-product">
      <a class="link-main" href="${a.download}" target="_blank" rel="noopener">
        <span class="link-thumb"><img src="${a.imageSmall}" alt="" width="96" height="54" loading="lazy"><span class="ribbon ribbon-free">Free</span></span>
        <span><strong>${a.name}</strong><small>${[a.format, a.size].filter(Boolean).join(" · ") || "Free asset"}</small></span>
      </a>
      <a class="btn-download" href="${a.download}" target="_blank" rel="noopener">↓ Download free</a>
    </div>`).join("");

  document.getElementById("links-products").innerHTML = products_html + assets_html;

  document.getElementById("links-more").innerHTML = LINKS.map(l => `
    <a class="link-item" href="${l.url}">
      <span><strong>${l.label}</strong><small>${l.note}</small></span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>`).join("");

  document.getElementById("links-socials").innerHTML = SITE.socials.map(s =>
    `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("");
})();
