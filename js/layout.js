/* ==========================================================
   Header & footer for every page.
   To change the menu, edit NAV below.
   ========================================================== */

const NAV = [
  { label: "Home", href: "index.html", page: "home" },
  { label: "Creators' Favorites", href: "links.html", page: "links" },
  { label: "Products", href: "products.html", page: "products" },
  { label: "Free Assets", href: "free-assets.html", page: "free-assets" },
  { label: "Supports", href: "supports.html", page: "supports" },
  { label: "About", href: "about.html", page: "about" }
];

(function () {
  const current = document.body.dataset.page;
  const root = document.body.dataset.root || ""; // "../" for pages inside a folder

  const links = NAV.map(n =>
    `<li><a href="${root}${n.href}"${n.page === current ? ' aria-current="page"' : ""}>${n.label}</a></li>`
  ).join("");

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container">
        <a class="logo" href="${root}index.html">${SITE.name}</a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
        <nav class="nav" id="site-nav" aria-label="Main"><ul>${links}</ul></nav>
      </div>`;

    const btn = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    const socials = SITE.socials.map(s =>
      `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`
    ).join("");
    const email = SITE.email ? `<li><a href="mailto:${SITE.email}">${SITE.email}</a></li>` : "";

    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <p class="footer-brand">${SITE.name}</p>
            <p style="margin-top:12px;max-width:340px">${SITE.tagline}</p>
          </div>
          <ul class="footer-links">${links}</ul>
          <ul class="footer-links">${socials}${email}</ul>
        </div>
        <p class="footer-bottom">© ${new Date().getFullYear()} ${SITE.name}. Made with an iPhone in Indonesia.</p>
      </div>`;
  }
})();
