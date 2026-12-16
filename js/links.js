/* Builds the Links (link in bio) page from data.js. */
(function () {
  const products = PRODUCTS.filter(p => p.featured);
  const icon = n => `<img class="btn-icon" src="assets/icons/${n}.svg" alt="" width="18" height="18">`;
  const mini = (brand, url, label) => url
    ? `<a class="btn-buy buy-${brand}" href="${url}" target="_blank" rel="noopener"><span class="buy-title">${icon(brand)}${label}</span></a>`
    : `<span class="btn-buy buy-${brand} is-disabled"><span class="buy-title">${icon(brand)}${label}</span><small>Coming soon</small></span>`;

  document.getElementById("links-products").innerHTML = products.map(p => `
    <div class="link-item link-product">
      <a class="link-main" href="product.html?id=${p.id}">
        <img src="${p.imageSmall}" alt="" width="96" height="54" loading="lazy">
        <span><strong>${p.name}</strong><small>View details</small></span>
        <span class="arrow" aria-hidden="true">→</span>
      </a>
      <div class="buy buy-mini">
        ${mini("trakteer", p.trakteer, "Trakteer · IDR")}
        ${mini("kofi", p.kofi, "Ko-fi · USD")}
      </div>
    </div>`).join("");

  document.getElementById("links-more").innerHTML = LINKS.map(l => `
    <a class="link-item" href="${l.url}">
      <span><strong>${l.label}</strong><small>${l.note}</small></span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>`).join("");

  document.getElementById("links-socials").innerHTML = SITE.socials.map(s =>
    `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("");
})();
