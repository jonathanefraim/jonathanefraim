/* ==========================================================
   Invoice Maker — runs fully in the browser.
   Data is saved in localStorage (this device only).
   To change the service presets or terms, edit the lists below.
   ========================================================== */

const INV_PRESETS = [
  { desc: "Videography", details: "Shooting with own gear", unit: "day" },
  { desc: "Videography (half day)", details: "Up to 4 hours", unit: "half day" },
  { desc: "Video editing", details: "Cut, music, subtitles", unit: "video" },
  { desc: "Short-form video (TikTok / Reels)", details: "Concept, shoot and edit, 9:16", unit: "video" },
  { desc: "Color grading", details: "", unit: "video" },
  { desc: "Photography", details: "Edited photos", unit: "photo" },
  { desc: "Content package", details: "", unit: "package" },
  { desc: "Scriptwriting & concept", details: "", unit: "project" },
  { desc: "Drone footage", details: "", unit: "day" },
  { desc: "Extra revision", details: "", unit: "revision" },
  { desc: "Usage rights for paid ads", details: "Whitelisting / boost", unit: "month" },
  { desc: "Raw footage handover", details: "", unit: "project" },
  { desc: "Rush delivery", details: "Delivered within 24 hours", unit: "project" },
  { desc: "Transport & accommodation", details: "", unit: "trip" }
];

const INV_TERMS = [
  "Includes 2 rounds of revisions. Extra revisions are charged separately.",
  "50% down payment before production. The balance is due before final files are delivered.",
  "Final files are delivered after full payment.",
  "Usage: organic social media for 3 months. Paid ads usage is charged separately.",
  "Raw footage is not included unless stated above.",
  "Cancellation less than 3 days before the shoot: the down payment is non-refundable.",
  "Late payment may delay delivery of future work.",
  "This quotation is valid for 14 days."
];

const INV_TAX_PRESETS = [
  { name: "PPN", rate: 11, mode: "add" },
  { name: "PPN", rate: 12, mode: "add" },
  { name: "PPh 23", rate: 2, mode: "deduct" },
  { name: "PPh 21", rate: 2.5, mode: "deduct" },
  { name: "PPh Final", rate: 0.5, mode: "deduct" },
  { name: "Tax", rate: "", mode: "add" }
];

const INV_COLORS = ["#1a1a18", "#b08d57", "#9c3d2e", "#2f5d50", "#2b4c7e", "#6b4f8a"];

(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const KEY_DRAFT = "inv.draft", KEY_ME = "inv.me", KEY_LIST = "inv.saved", KEY_COUNT = "inv.counter";

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("Storage is full. Remove some saved invoices or smaller pictures."); return false; } }
  };

  const today = () => new Date().toISOString().slice(0, 10);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function nextNumber(type) {
    const d = new Date();
    const n = (store.get(KEY_COUNT, 0) || 0) + 1;
    const prefix = type === "quotation" ? "QUO" : "INV";
    return `${prefix}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(n).padStart(3, "0")}`;
  }
  function bumpCounter() { store.set(KEY_COUNT, (store.get(KEY_COUNT, 0) || 0) + 1); }

  const blankMe = () => ({
    from: { logo: "", name: "", role: "", email: "", phone: "", social: "", npwp: "", address: "" },
    pay: { bank: "", accNo: "", accName: "", ewallet: "", link: "", qris: "" },
    signName: "", marks: [], template: "minimal", accent: INV_COLORS[0],
    terms_text: INV_TERMS.slice(0, 3).join("\n")
  });

  function blankInvoice(type = "invoice") {
    const me = Object.assign(blankMe(), store.get(KEY_ME, {}));
    return {
      id: uid(), docType: type, number: nextNumber(type),
      issueDate: today(), terms: type === "quotation" ? "14" : "7", dueDate: "", status: "unpaid",
      from: me.from, pay: me.pay, signName: me.signName, marks: me.marks || [],
      template: me.template, accent: me.accent, terms_text: me.terms_text,
      to: { name: "", pic: "", email: "", phone: "", address: "" },
      project: { title: "", date: "", ref: "" },
      items: [{ desc: "", details: "", qty: 1, unit: "project", rate: "" }],
      discount: { type: "pct", value: "" }, dp: { type: "pct", value: "" },
      taxes: [],
      notes: "Thank you for working with me!"
    };
  }

  /* Upgrade invoices saved by the first version */
  function upgrade(x) {
    if (!x) return x;
    if (!x.taxes) {
      x.taxes = [];
      if (x.tax && x.tax.on) x.taxes.push({ name: x.tax.name, rate: x.tax.rate, mode: "add" });
      if (x.wht && x.wht.on) x.taxes.push({ name: x.wht.name, rate: x.wht.rate, mode: "deduct" });
    }
    if (!x.marks) x.marks = x.signature ? [{ id: uid(), kind: "signature", img: x.signature, x: null, y: null, w: 180 }] : [];
    delete x.tax; delete x.wht; delete x.signature; delete x.currency;
    return x;
  }

  let S = upgrade(store.get(KEY_DRAFT, null)) || blankInvoice();
  const state = () => S;

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = s => esc(s).replace(/\n/g, "<br>");
  const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => (a[k] ??= {}), o)[last] = v; }

  function money(v) {
    return "Rp" + Math.round(v).toLocaleString("id-ID");
  }
  function fmtDate(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function dueDate() {
    if (S.terms === "custom") return S.dueDate;
    const d = new Date((S.issueDate || today()) + "T00:00:00");
    d.setDate(d.getDate() + num(S.terms));
    return d.toISOString().slice(0, 10);
  }

  /* Number to English words (for "Amount in words") */
  function words(n) {
    const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
    const b = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    const under1000 = x => {
      let s = "";
      if (x >= 100) { s += a[Math.floor(x / 100)] + " hundred"; x %= 100; if (x) s += " "; }
      if (x >= 20) { s += b[Math.floor(x / 10)]; if (x % 10) s += "-" + a[x % 10]; }
      else if (x) s += a[x];
      return s;
    };
    if (n === 0) return "zero";
    const scales = ["", " thousand", " million", " billion", " trillion"];
    let out = [], i = 0;
    while (n > 0 && i < scales.length) { const c = n % 1000; if (c) out.unshift(under1000(c) + scales[i]); n = Math.floor(n / 1000); i++; }
    return out.join(" ");
  }
  const amountWords = v => words(Math.round(v)) + " rupiah";
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function totals(S = state()) {
    const sub = S.items.reduce((t, i) => t + num(i.qty) * num(i.rate), 0);
    const disc = Math.min(sub, S.discount.type === "pct" ? sub * num(S.discount.value) / 100 : num(S.discount.value));
    const base = sub - disc;
    const taxLines = (S.taxes || []).filter(x => num(x.rate)).map(x => ({ ...x, amount: base * num(x.rate) / 100 }));
    const total = base + taxLines.reduce((t, x) => t + (x.mode === "deduct" ? -x.amount : x.amount), 0);
    let dp = S.dp.type === "pct" ? total * num(S.dp.value) / 100 : num(S.dp.value);
    dp = Math.min(dp, total);
    const isInv = S.docType === "invoice";
    const paid = !isInv ? 0 : S.status === "paid" ? total : S.status === "dp" ? dp : 0;
    return { sub, disc, base, taxLines, total, dp, paid, due: total - paid };
  }

  /* ---------- preview ---------- */
  function render() {
    const t = totals();
    const isInv = S.docType === "invoice";
    const f = S.from, c = S.to, p = S.project, pay = S.pay;
    const title = isInv ? "Invoice" : "Quotation";
    const due = dueDate();
    const items = S.items.filter(i => i.desc || num(i.rate));

    const fromLines = [f.role, f.address, [f.phone && "WA " + f.phone, f.email].filter(Boolean).join(" · "), f.social, f.npwp && "NPWP " + f.npwp].filter(Boolean);
    const toLines = [c.pic && "Attn: " + c.pic, c.address, [c.phone, c.email].filter(Boolean).join(" · ")].filter(Boolean);

    const rows = items.map((i, n) => `
      <tr>
        <td class="p-n">${n + 1}</td>
        <td><strong>${esc(i.desc) || "&nbsp;"}</strong>${i.details ? `<small>${nl(i.details)}</small>` : ""}</td>
        <td class="p-r">${esc(i.qty)} ${esc(i.unit)}</td>
        <td class="p-r">${money(num(i.rate))}</td>
        <td class="p-r">${money(num(i.qty) * num(i.rate))}</td>
      </tr>`).join("") || `<tr><td></td><td class="p-empty" colspan="4">Add your services in the form</td></tr>`;

    const line = (label, value, cls = "") => `<div class="p-tl ${cls}"><span>${label}</span><span>${value}</span></div>`;
    let sums = line("Subtotal", money(t.sub));
    if (t.disc) sums += line(`Discount${S.discount.type === "pct" ? " " + num(S.discount.value) + "%" : ""}`, "−" + money(t.disc));
    t.taxLines.forEach(x => {
      sums += x.mode === "deduct"
        ? line(`${esc(x.name || "Tax")} ${num(x.rate)}% (withheld by client)`, "−" + money(x.amount))
        : line(`${esc(x.name || "Tax")} ${num(x.rate)}%`, money(x.amount));
    });
    sums += line("Total", money(t.total), "p-total");
    const dpPct = S.dp.type === "pct" ? ` (${num(S.dp.value)}%)` : "";
    if (isInv && S.status === "paid") {
      sums += line("Paid", "−" + money(t.paid)) + line("Balance due", money(0), "p-due");
    } else if (isInv && S.status === "dp" && t.paid) {
      sums += line("Down payment received", "−" + money(t.paid)) + line("Balance due", money(t.due), "p-due");
    } else if (t.dp) {
      sums += line(isInv ? "Down payment to pay now" + dpPct : "Down payment" + dpPct, money(t.dp), "p-due");
      sums += line("Balance after down payment", money(t.total - t.dp));
    }

    const payLines = [
      pay.bank && `<div><span>Bank</span><strong>${esc(pay.bank)}</strong></div>`,
      pay.accNo && `<div><span>Account no.</span><strong>${esc(pay.accNo)}</strong></div>`,
      pay.accName && `<div><span>Account name</span><strong>${esc(pay.accName)}</strong></div>`,
      pay.ewallet && `<div><span>E-wallet</span><strong>${esc(pay.ewallet)}</strong></div>`,
      pay.link && `<div><span>Pay online</span><strong>${esc(pay.link.replace(/^https?:\/\//, ""))}</strong></div>`
    ].filter(Boolean).join("");

    const stamp = isInv && S.status === "paid" ? `<div class="p-stamp">Paid</div>` : isInv && S.status === "dp" ? `<div class="p-stamp p-stamp-dp">DP received</div>` : "";
    const termsList = (S.terms_text || "").split("\n").map(s => s.trim()).filter(Boolean);

    const paper = $("#paper");
    paper.className = `paper tpl-${S.template}`;
    paper.style.setProperty("--ac", S.accent);
    paper.innerHTML = `
      ${stamp}
      <header class="p-head">
        <div class="p-brand">
          ${f.logo ? `<img class="p-logo" src="${f.logo}" alt="">` : ""}
          <div>
            <div class="p-name">${esc(f.name) || `<span class="p-ph">Your name or company</span>`}</div>
            ${fromLines.map(l => `<div class="p-meta">${esc(l)}</div>`).join("")}
          </div>
        </div>
        <div class="p-title">
          <h2>${title}</h2>
          <div class="p-no">${esc(S.number)}</div>
        </div>
      </header>

      <section class="p-info">
        <div>
          <div class="p-label">${isInv ? "Bill to" : "Prepared for"}</div>
          <div class="p-client">${esc(c.name) || `<span class="p-ph">Client name</span>`}</div>
          ${toLines.map(l => `<div class="p-meta">${esc(l)}</div>`).join("")}
        </div>
        <div class="p-dates">
          <div><span>Issue date</span><strong>${fmtDate(S.issueDate)}</strong></div>
          <div><span>${isInv ? "Due date" : "Valid until"}</span><strong>${S.terms === "0" && isInv ? "On receipt" : fmtDate(due)}</strong></div>
          ${p.title ? `<div><span>Project</span><strong>${esc(p.title)}</strong></div>` : ""}
          ${p.date ? `<div><span>Shoot date</span><strong>${esc(p.date)}</strong></div>` : ""}
          ${p.ref ? `<div><span>Reference</span><strong>${esc(p.ref)}</strong></div>` : ""}
        </div>
      </section>

      <table class="p-table">
        <thead><tr><th class="p-n">#</th><th>Description</th><th class="p-r">Qty</th><th class="p-r">Rate</th><th class="p-r">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>

      <section class="p-sum">
        <div class="p-words">${t.total ? `<div class="p-label">Amount in words</div><em>${cap(amountWords(isInv && t.paid ? t.due : t.total))}</em>` : ""}</div>
        <div class="p-totals">${sums}</div>
      </section>

      <section class="p-foot">
        <div class="p-pay">
          ${payLines || pay.qris ? `<div class="p-label">Payment details</div>` : ""}
          <div class="p-pay-inner">
            ${payLines ? `<div class="p-pay-lines">${payLines}</div>` : ""}
            ${pay.qris ? `<figure class="p-qris"><img src="${pay.qris}" alt="QRIS"><figcaption>Scan QRIS</figcaption></figure>` : ""}
          </div>
        </div>
        <div class="p-sign">
          <div class="p-sign-space"></div>
          <div class="p-sign-name">${esc(S.signName || f.name) || "&nbsp;"}</div>
        </div>
      </section>

      ${S.notes ? `<p class="p-notes">${nl(S.notes)}</p>` : ""}
      ${termsList.length ? `<section class="p-terms"><div class="p-label">Terms</div><ol>${termsList.map(x => `<li>${esc(x)}</li>`).join("")}</ol></section>` : ""}
      ${(S.marks || []).map(m => `<img class="p-mark" data-mark-id="${m.id}" src="${m.img}" alt="" draggable="false">`).join("")}
    `;
    placeMarks();
    fitPaper();
  }

  function fitPaper() {
    const fit = $("#paper-fit"), paper = $("#paper");
    const w = fit.clientWidth;
    if (!w) return;
    const scale = Math.min(1, w / 794);
    paper.style.transform = `scale(${scale})`;
    fit.style.height = paper.offsetHeight * scale + "px";
  }

  /* ---------- signature & stamp: free placement ---------- */
  function autoPos(m, img) {
    // default: sit on the signature line; a stamp overlaps it slightly to the left
    const sign = $("#paper .p-sign"), paper = $("#paper");
    if (!sign) return { x: 560, y: 900 };
    let x = 0, y = 0, el = sign;
    while (el && el !== paper) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : (m.h || 1) / (m.wNat || 1);
    const h = m.w * ratio;
    if (m.kind === "stamp") return { x: x - m.w * 0.35, y: y + 40 - h / 2 };
    return { x: x + (sign.offsetWidth - m.w) / 2, y: y + 66 - h };
  }
  function placeMarks() {
    (S.marks || []).forEach((m, i) => {
      const img = $(`#paper [data-mark-id="${m.id}"]`); if (!img) return;
      img.style.width = m.w + "px";
      const put = () => { const pos = m.x == null ? autoPos(m, img) : m; img.style.left = pos.x + "px"; img.style.top = pos.y + "px"; };
      put();
      if (!img.complete) img.onload = put;
    });
  }
  let drag = null;
  $("#paper").addEventListener("pointerdown", e => {
    const img = e.target.closest(".p-mark"); if (!img) return;
    e.preventDefault();
    const m = S.marks.find(x => x.id === img.dataset.markId); if (!m) return;
    const scale = $("#paper").getBoundingClientRect().width / 794;
    drag = { m, img, scale, sx: e.clientX, sy: e.clientY, ox: parseFloat(img.style.left), oy: parseFloat(img.style.top) };
    img.setPointerCapture(e.pointerId); img.classList.add("dragging");
  });
  $("#paper").addEventListener("pointermove", e => {
    if (!drag) return;
    const paper = $("#paper");
    const x = Math.max(-20, Math.min(794 - 20, drag.ox + (e.clientX - drag.sx) / drag.scale));
    const y = Math.max(-20, Math.min(paper.offsetHeight - 20, drag.oy + (e.clientY - drag.sy) / drag.scale));
    drag.img.style.left = x + "px"; drag.img.style.top = y + "px";
    drag.m.x = x; drag.m.y = y;
  });
  const endDrag = () => { if (!drag) return; drag.img.classList.remove("dragging"); drag = null; changed(); };
  $("#paper").addEventListener("pointerup", endDrag);
  $("#paper").addEventListener("pointercancel", endDrag);

  function renderMarks() {
    $("#marks").innerHTML = (S.marks || []).map(m => `
      <div class="mark" data-id="${m.id}">
        <img src="${m.img}" alt="">
        <div class="grow">
          <strong>${m.kind === "stamp" ? "Stamp" : "Signature"}</strong>
          <label>Size<input type="range" min="60" max="360" step="2" value="${m.w}" data-mark-size></label>
          <span class="mark-btns">
            <button type="button" data-mark-act="reset">Reset position</button>
            <button type="button" data-mark-act="remove">Remove</button>
          </span>
        </div>
      </div>`).join("");
  }
  $("#marks").addEventListener("input", e => {
    if (!e.target.matches("[data-mark-size]")) return;
    const m = S.marks.find(x => x.id === e.target.closest(".mark").dataset.id);
    m.w = +e.target.value; placeMarks();
    clearTimeout(saveTimer); saveTimer = setTimeout(saveDraft, 300);
  });
  $("#marks").addEventListener("click", e => {
    const b = e.target.closest("[data-mark-act]"); if (!b) return;
    const id = b.closest(".mark").dataset.id;
    if (b.dataset.markAct === "remove") S.marks = S.marks.filter(x => x.id !== id);
    else { const m = S.marks.find(x => x.id === id); m.x = m.y = null; }
    renderMarks(); changed();
  });
  $$("[data-mark]").forEach(input => input.addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    const kind = input.dataset.mark;
    importMark(file, $("#mark-clean").checked, (url, wNat, h) => {
      S.marks = S.marks || [];
      S.marks.push({ id: uid(), kind, img: url, x: null, y: null, w: kind === "stamp" ? 130 : 180, wNat, h });
      renderMarks(); changed();
      toast("Added. Drag it on the preview to move it.");
    });
    e.target.value = "";
  }));
  function importMark(file, clean, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 700 / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        const c = cv.getContext("2d");
        c.drawImage(img, 0, 0, cv.width, cv.height);
        if (clean) {
          // make light paper transparent, keep the ink
          const d = c.getImageData(0, 0, cv.width, cv.height), px = d.data;
          for (let i = 0; i < px.length; i += 4) {
            const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
            if (lum > 200) px[i + 3] = 0;
            else if (lum > 150) px[i + 3] = Math.round(px[i + 3] * (200 - lum) / 50);
          }
          c.putImageData(d, 0, 0);
        }
        cb(cv.toDataURL("image/png"), cv.width, cv.height);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  /* ---------- taxes ---------- */
  function renderTaxes() {
    $("#taxes").innerHTML = (S.taxes || []).map((x, n) => `
      <div class="tax-row" data-n="${n}">
        <input data-tf="name" value="${esc(x.name)}" placeholder="Tax name" aria-label="Tax name">
        <span class="tax-rate"><input type="number" min="0" step="any" inputmode="decimal" data-tf="rate" value="${esc(x.rate)}" placeholder="0" aria-label="Rate"><span>%</span></span>
        <select data-tf="mode" aria-label="Add or deduct"><option value="add"${x.mode === "add" ? " selected" : ""}>Add</option><option value="deduct"${x.mode === "deduct" ? " selected" : ""}>Deduct</option></select>
        <button type="button" class="item-del" data-tax-del="${n}" aria-label="Remove tax">×</button>
      </div>`).join("");
  }
  $("#tax-chips").innerHTML = INV_TAX_PRESETS.map((t, i) => `<button type="button" data-tax-add="${i}">+ ${t.rate === "" ? "Other tax" : `${t.name} ${String(t.rate).replace(".", ",")}%`}</button>`).join("");
  $("#tax-chips").addEventListener("click", e => {
    const b = e.target.closest("[data-tax-add]"); if (!b) return;
    S.taxes = S.taxes || [];
    S.taxes.push({ ...INV_TAX_PRESETS[+b.dataset.taxAdd] });
    renderTaxes(); changed();
    if (INV_TAX_PRESETS[+b.dataset.taxAdd].rate === "") $$("#taxes .tax-row").pop().querySelector('[data-tf="rate"]').focus();
  });
  $("#taxes").addEventListener("input", e => {
    const f = e.target.dataset.tf; if (!f) return;
    S.taxes[+e.target.closest(".tax-row").dataset.n][f] = e.target.value;
    changed();
  });
  $("#taxes").addEventListener("click", e => {
    const b = e.target.closest("[data-tax-del]"); if (!b) return;
    S.taxes.splice(+b.dataset.taxDel, 1); renderTaxes(); changed();
  });

  /* ---------- form ---------- */
  function fillForm() {
    $$("[data-bind]").forEach(el => {
      const v = getPath(S, el.dataset.bind);
      if (el.type === "checkbox") el.checked = !!v; else el.value = v ?? "";
    });
    $$("[data-seg]").forEach(seg => $$("button", seg).forEach(b => b.setAttribute("aria-pressed", b.dataset.value === S[seg.dataset.seg])));
    $$("[data-img]").forEach(box => showImg(box, getPath(S, box.dataset.img)));
    $$("#swatches button").forEach(b => b.setAttribute("aria-pressed", b.dataset.color === S.accent));
    renderMarks();
    renderTaxes();
    renderItems();
    toggles();
  }

  function toggles() {
    const isInv = S.docType === "invoice";
    $$("[data-show]").forEach(el => {
      const k = el.dataset.show;
      el.hidden = k === "custom-due" ? S.terms !== "custom" : k === "invoice-only" ? !isInv : false;
    });
    $("[data-due-label]").textContent = isInv ? "Due" : "Valid for";
  }

  function renderItems() {
    $("#items").innerHTML = S.items.map((i, n) => `
      <div class="item" data-i="${n}">
        <div class="item-top">
          <input data-f="desc" value="${esc(i.desc)}" placeholder="Service, e.g. Video editing" aria-label="Service">
          <button type="button" class="item-del" data-del="${n}" aria-label="Remove line">×</button>
        </div>
        <input data-f="details" value="${esc(i.details)}" placeholder="Details (optional): duration, format, deliverables" aria-label="Details">
        <div class="item-nums">
          <label>Qty<input type="number" min="0" step="any" inputmode="decimal" data-f="qty" value="${esc(i.qty)}"></label>
          <label>Unit<input data-f="unit" list="unit-list" value="${esc(i.unit)}"></label>
          <label>Rate<input type="number" min="0" step="any" inputmode="decimal" data-f="rate" value="${esc(i.rate)}" placeholder="0"></label>
          <div class="item-amt"><span>Amount</span><strong>${money(num(i.qty) * num(i.rate))}</strong></div>
        </div>
      </div>`).join("") + `<datalist id="unit-list">${["project", "video", "day", "half day", "hour", "photo", "package", "revision", "month", "trip", "item"].map(u => `<option>${u}</option>`).join("")}</datalist>`;
  }

  let saveTimer;
  function changed(rerenderItems) {
    if (rerenderItems) renderItems();
    toggles();
    render();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 300);
  }
  function saveDraft() {
    store.set(KEY_DRAFT, S);
    // remember "my details" for the next invoice
    store.set(KEY_ME, { from: S.from, pay: S.pay, signName: S.signName, marks: S.marks, template: S.template, accent: S.accent, terms_text: S.terms_text });
  }

  const form = $("#inv-form");
  form.addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.bind) {
      setPath(S, el.dataset.bind, el.type === "checkbox" ? el.checked : el.value);
      if (el.dataset.bind === "to.name") fillClient(el.value);
      changed();
    } else if (el.dataset.f) {
      const n = +el.closest(".item").dataset.i;
      S.items[n][el.dataset.f] = el.value;
      const amt = el.closest(".item").querySelector(".item-amt strong");
      amt.textContent = money(num(S.items[n].qty) * num(S.items[n].rate));
      changed();
    }
  });

  form.addEventListener("click", e => {
    const segBtn = e.target.closest("[data-seg] button");
    if (segBtn) {
      const key = segBtn.parentElement.dataset.seg;
      const old = S[key];
      S[key] = segBtn.dataset.value;
      if (key === "docType" && old !== S.docType) {
        S.number = S.number.replace(/^(INV|QUO)/, S.docType === "quotation" ? "QUO" : "INV");
        if (S.docType === "quotation" && !S.terms_text.includes("quotation is valid")) S.terms_text += (S.terms_text ? "\n" : "") + INV_TERMS[7];
      }
      fillForm(); changed(); return;
    }
    const del = e.target.closest("[data-del]");
    if (del) { S.items.splice(+del.dataset.del, 1); if (!S.items.length) S.items.push({ desc: "", details: "", qty: 1, unit: "project", rate: "" }); changed(true); return; }
    const sw = e.target.closest("#swatches button");
    if (sw) { S.accent = sw.dataset.color; $$("#swatches button").forEach(b => b.setAttribute("aria-pressed", b === sw)); changed(); return; }
    const chip = e.target.closest("#term-chips button");
    if (chip) {
      const t = INV_TERMS[+chip.dataset.t];
      if (!S.terms_text.includes(t)) { S.terms_text = (S.terms_text.trim() ? S.terms_text.trim() + "\n" : "") + t; $("#terms-text").value = S.terms_text; changed(); }
      return;
    }
  });

  // presets & chips
  $("#preset").innerHTML += INV_PRESETS.map((p, i) => `<option value="${i}">${esc(p.desc)}</option>`).join("");
  $("#preset").addEventListener("change", e => {
    if (e.target.value === "") return;
    const p = INV_PRESETS[+e.target.value];
    const blank = S.items.length === 1 && !S.items[0].desc && !num(S.items[0].rate);
    const row = { desc: p.desc, details: p.details, qty: 1, unit: p.unit, rate: "" };
    if (blank) S.items[0] = row; else S.items.push(row);
    e.target.value = "";
    changed(true);
    const last = $$("#items .item").pop();
    last && last.querySelector('[data-f="rate"]').focus();
  });
  $("#term-chips").innerHTML = INV_TERMS.map((t, i) => `<button type="button" data-t="${i}">${esc(t.length > 44 ? t.slice(0, 42) + "…" : t)}</button>`).join("");
  $("#swatches").innerHTML = INV_COLORS.map(c => `<button type="button" data-color="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join("");

  /* ---------- clients (from saved invoices) ---------- */
  function clients() {
    const map = {};
    store.get(KEY_LIST, []).forEach(i => { if (i.to && i.to.name) map[i.to.name.toLowerCase()] = i.to; });
    return map;
  }
  function refreshClientList() { $("#client-list").innerHTML = Object.values(clients()).map(c => `<option value="${esc(c.name)}">`).join(""); }
  function fillClient(name) {
    const c = clients()[name.trim().toLowerCase()];
    if (!c) return;
    S.to = Object.assign({}, c);
    $$('[data-bind^="to."]').forEach(el => { el.value = getPath(S, el.dataset.bind) || ""; });
  }

  /* ---------- images ---------- */
  function resizeImage(file, max, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/png", 0.9));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function showImg(box, src) {
    const img = $("img", box);
    img.hidden = !src; if (src) img.src = src;
    $("span", box).hidden = !!src;
    $(".img-remove", box).hidden = !src;
  }
  $$("[data-img]").forEach(box => {
    $("input", box).addEventListener("change", e => {
      const file = e.target.files[0]; if (!file) return;
      resizeImage(file, 500, url => { setPath(S, box.dataset.img, url); showImg(box, url); changed(); });
      e.target.value = "";
    });
    $(".img-remove", box).addEventListener("click", () => { setPath(S, box.dataset.img, ""); showImg(box, ""); changed(); });
  });

  /* ---------- saved invoices ---------- */
  function renderSaved() {
    const list = store.get(KEY_LIST, []);
    refreshClientList();
    if (!list.length) { $("#saved-list").innerHTML = `<p class="hint">Nothing saved yet. Tap "Save" at the top.</p>`; return; }
    $("#saved-list").innerHTML = `<ul class="saved">${list.map(i => {
      const tot = money(totals(upgrade(i)).total);
      const badge = i.docType === "quotation" ? "Quote" : i.status === "paid" ? "Paid" : i.status === "dp" ? "DP" : "Unpaid";
      return `<li data-id="${i.id}">
        <button type="button" class="saved-open" data-act="open">
          <strong>${esc(i.number)}</strong>
          <small>${esc(i.to.name || "No client")} · ${tot}</small>
        </button>
        <span class="saved-badge saved-${badge.toLowerCase()}">${badge}</span>
        <span class="saved-more">
          ${i.docType === "quotation" ? `<button type="button" data-act="convert">Make invoice</button>` : ""}
          <button type="button" data-act="copy">Duplicate</button>
          <button type="button" data-act="delete">Delete</button>
        </span>
      </li>`;
    }).join("")}</ul>`;
  }
  $("#saved-list").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const id = b.closest("li").dataset.id;
    const list = store.get(KEY_LIST, []);
    const inv = list.find(i => i.id === id); if (!inv) return;
    const act = b.dataset.act;
    if (act === "open") { S = upgrade(JSON.parse(JSON.stringify(inv))); toast("Opened " + inv.number); }
    if (act === "copy" || act === "convert") {
      S = upgrade(JSON.parse(JSON.stringify(inv)));
      S.id = uid(); S.issueDate = today(); S.status = "unpaid";
      if (act === "convert") { S.docType = "invoice"; S.terms = "7"; S.terms_text = S.terms_text.split("\n").filter(t => !/quotation is valid/i.test(t)).join("\n"); }
      S.number = nextNumber(S.docType);
      toast(act === "convert" ? "Invoice made from quotation. Tap Save to keep it." : "Copied. Tap Save to keep it.");
    }
    if (act === "delete") {
      if (!confirm("Delete " + inv.number + "?")) return;
      store.set(KEY_LIST, list.filter(i => i.id !== id)); renderSaved(); return;
    }
    fillForm(); changed();
    window.scrollTo({ top: $("#inv-form").offsetTop - 140, behavior: "smooth" });
  });

  function saveInvoice() {
    const list = store.get(KEY_LIST, []);
    const i = list.findIndex(x => x.id === S.id);
    const copy = JSON.parse(JSON.stringify(S));
    if (i >= 0) list[i] = copy; else { list.unshift(copy); bumpCounter(); }
    if (store.set(KEY_LIST, list)) { saveDraft(); renderSaved(); toast("Saved on this device"); }
  }

  /* ---------- WhatsApp ---------- */
  function waText() {
    const t = totals(), isInv = S.docType === "invoice", pay = S.pay;
    const hi = S.to.pic || S.to.name;
    const L = [];
    L.push(`Hi${hi ? " " + hi : ""}, here is my ${isInv ? "invoice" : "quotation"} ${S.number}${S.project.title ? " for " + S.project.title : ""}.`);
    L.push("");
    if (isInv) {
      L.push(`Total: ${money(t.total)}`);
      if (t.paid && S.status !== "paid") L.push(`Down payment received: ${money(t.paid)}`);
      if (!t.paid && t.dp) L.push(`Down payment to pay now: ${money(t.dp)}`);
      else L.push(`Amount to pay: ${money(t.due)}`);
      L.push(`Due: ${S.terms === "0" ? "on receipt" : fmtDate(dueDate())}`);
    } else {
      L.push(`Total: ${money(t.total)}`);
      if (t.dp) L.push(`Down payment: ${money(t.dp)}`);
      L.push(`Valid until: ${fmtDate(dueDate())}`);
    }
    if (isInv && (pay.bank || pay.accNo || pay.ewallet || pay.link)) {
      L.push(""); L.push("Payment:");
      if (pay.bank || pay.accNo) L.push(`${pay.bank} ${pay.accNo}${pay.accName ? " a.n. " + pay.accName : ""}`.trim());
      if (pay.ewallet) L.push(pay.ewallet);
      if (pay.link) L.push(pay.link);
    }
    L.push(""); L.push("The PDF is attached. Thank you!");
    if (S.from.name) L.push(S.from.name);
    return L.join("\n");
  }
  function waPhone(p) {
    let d = String(p || "").replace(/\D/g, "");
    if (d.startsWith("0")) d = "62" + d.slice(1);
    else if (d.startsWith("8")) d = "62" + d;
    return d;
  }

  /* ---------- toolbar ---------- */
  $(".inv-toolbar").addEventListener("click", e => {
    const tab = e.target.closest("button[data-tab]");
    if (tab) {
      document.body.dataset.tab = tab.dataset.tab;
      $$("button[data-tab]").forEach(b => b.setAttribute("aria-selected", b === tab));
      if (tab.dataset.tab === "preview") requestAnimationFrame(fitPaper);
      const bar = $(".inv-toolbar");
      window.scrollTo({ top: $(".inv-layout").offsetTop - 64 - bar.offsetHeight, behavior: "smooth" });
      return;
    }
    const a = e.target.closest("[data-action]"); if (!a) return;
    const act = a.dataset.action;
    if (act === "new") {
      if (!confirm("Start a new invoice? Unsaved changes on this one will be lost.")) return;
      S = blankInvoice(S.docType); fillForm(); changed(); toast("New " + S.docType);
    }
    if (act === "save") saveInvoice();
    if (act === "whatsapp") window.open(`https://wa.me/${waPhone(S.to.phone)}?text=${encodeURIComponent(waText())}`, "_blank", "noopener");
    if (act === "pdf") {
      const old = document.title;
      document.title = (S.number + " " + (S.to.name || "")).trim().replace(/[\/\\:*?"<>|]+/g, "-");
      window.print();
      setTimeout(() => { document.title = old; }, 1000);
    }
  });
  form.addEventListener("click", e => {
    const a = e.target.closest("[data-action]"); if (!a) return;
    if (a.dataset.action === "add-item") {
      S.items.push({ desc: "", details: "", qty: 1, unit: "project", rate: "" });
      changed(true);
      $$("#items .item").pop().querySelector("input").focus();
    }
    if (a.dataset.action === "backup") {
      const data = { saved: store.get(KEY_LIST, []), me: store.get(KEY_ME, {}), counter: store.get(KEY_COUNT, 0), draft: S };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      const link = Object.assign(document.createElement("a"), { href: url, download: `invoice-backup-${today()}.json` });
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  $("#restore-file").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!Array.isArray(d.saved)) throw 0;
        const list = store.get(KEY_LIST, []);
        d.saved.forEach(i => { if (!list.some(x => x.id === i.id)) list.push(i); });
        store.set(KEY_LIST, list);
        if (d.me) store.set(KEY_ME, d.me);
        store.set(KEY_COUNT, Math.max(store.get(KEY_COUNT, 0), d.counter || 0));
        renderSaved(); toast(`Restored ${d.saved.length} invoices`);
      } catch (err) { toast("That file is not an invoice backup."); }
    };
    r.readAsText(f);
    e.target.value = "";
  });

  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  window.addEventListener("resize", fitPaper);
  window.addEventListener("beforeprint", () => { $("#paper").style.transform = "none"; });
  window.addEventListener("afterprint", fitPaper);

  document.body.dataset.tab = "edit";
  fillForm();
  render();
  renderSaved();
  if (document.fonts) document.fonts.ready.then(fitPaper);
})();
