/* Builds the Links (link in bio) page from data.js. */
(function () {
  const products = PRODUCTS.filter(p => p.featured);
  document.getElementById("links-products").innerHTML = products.map(p => `
    <a class="link-item link-product" href="product.html?id=${p.id}">
      <img src="${p.imageSmall}" alt="" width="96" height="54" loading="lazy">
      <span><strong>${p.name}</strong><small>${p.price}${p.priceUsd ? " · " + p.priceUsd : ""}</small></span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>`).join("");

  document.getElementById("links-more").innerHTML = LINKS.map(l => `
    <a class="link-item" href="${l.url}">
      <span><strong>${l.label}</strong><small>${l.note}</small></span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>`).join("");

  document.getElementById("links-socials").innerHTML = SITE.socials.map(s =>
    `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("");
})();
