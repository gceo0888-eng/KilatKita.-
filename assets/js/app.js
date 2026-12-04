/* KilatKita - logika tampilan Tahap 1: beranda, katalog, detail produk. */
const App = (function () {
  const C = APP_CONFIG;
  const ROOT = document.body.dataset.root || "";
  const PAGE = document.body.dataset.page;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rp = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
  const asset = p => /^(https?:|data:|blob:)/.test(p || "") ? p : ROOT + (p || "");
  const $ = (s, el) => (el || document).querySelector(s);
  const byOrder = (a, b) => (a.order || 0) - (b.order || 0);

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    let box = $("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast " + (type || "info");
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 250); }, 3200);
  }

  /* ---------- Modal ---------- */
  function modal(o) {
    const prev = document.activeElement;
    const ov = document.createElement("div");
    ov.className = "overlay";
    ov.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' +
      '<div class="sheet-head"><h2>' + esc(o.title) + '</h2><button class="icon-btn" data-x aria-label="Tutup">' + Icons.get("close", 20) + '</button></div>' +
      '<div class="sheet-body">' + o.html + '</div>' +
      '<div class="sheet-foot">' + (o.actions || []).map((a, i) => '<button class="btn ' + (a.kind || "ghost") + '" data-a="' + i + '">' + esc(a.label) + '</button>').join("") + '</div></div>';
    function close() { ov.remove(); document.removeEventListener("keydown", onKey); if (prev && prev.focus) prev.focus(); }
    function onKey(e) { if (e.key === "Escape") close(); }
    ov.addEventListener("click", e => {
      if (e.target === ov || e.target.closest("[data-x]")) return close();
      const b = e.target.closest("[data-a]");
      if (b) { const a = o.actions[+b.dataset.a]; if (a.onClick) a.onClick(); close(); }
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(ov);
    const f = ov.querySelector("button[data-a], button[data-x]"); if (f) f.focus();
  }

  /* ---------- Tema dan identitas ---------- */
  function applyTheme() {
    const t = C.theme, r = document.documentElement.style;
    r.setProperty("--bg", t.background); r.setProperty("--primary", t.primary); r.setProperty("--accent", t.accent);
    r.setProperty("--surface", t.surface); r.setProperty("--card", t.card); r.setProperty("--text", t.text);
    r.setProperty("--muted", t.muted); r.setProperty("--radius", t.radius); r.setProperty("--font", t.font);
    document.title = (document.body.dataset.title ? document.body.dataset.title + " - " : "") + C.appName;
    let ic = $('link[rel="icon"]'); if (!ic) { ic = document.createElement("link"); ic.rel = "icon"; document.head.appendChild(ic); }
    ic.href = asset(C.favicon);
    let m = $('meta[name="theme-color"]'); if (m) m.content = t.background;
    let d = $('meta[name="description"]'); if (d) d.content = C.description;
  }

  /* ---------- Komponen ---------- */
  function tile(p, cls) {
    const inner = p.image ? '<img src="' + esc(asset(p.image)) + '" alt="" loading="lazy">' : Icons.get(p.icon, 26);
    return '<span class="tile ' + (cls || "") + '" style="--c:' + esc(p.color || C.theme.primary) + '">' + inner + '</span>';
  }
  function productCard(p) {
    const min = Catalog.minPrice(p);
    return '<a class="pcard" href="' + ROOT + 'pages/product.html?id=' + encodeURIComponent(p.id) + '">' + tile(p) +
      '<strong>' + esc(p.name) + '</strong><small>' + (min ? 'Mulai ' + rp(min) : esc(p.categoryName)) + '</small></a>';
  }
  function skeleton(n, cls) { return new Array(n + 1).join('<div class="skel ' + (cls || "") + '"></div>'); }
  function empty(title, text) { return '<div class="empty"><div class="empty-ic">' + Icons.get("search", 28) + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div>'; }
  function later(fn, ms) { setTimeout(fn, ms == null ? 350 : ms); }

  function openNotifications() {
    const items = C.notifications || [];
    modal({
      title: "Notifikasi",
      html: items.length ? '<span class="badge">DEMO</span>' + items.map(n => '<div class="notif"><strong>' + esc(n.title) + '</strong><p>' + esc(n.text) + '</p><small>' + esc(n.time) + '</small></div>').join("")
        : empty("Belum ada notifikasi", "Info pesanan dan promo akan muncul di sini."),
      actions: [{ label: "Tutup", kind: "ghost" }]
    });
  }
  function bindHeader() {
    const b = $("#btnBell"), p = $("#btnProfile");
    if (b) b.addEventListener("click", openNotifications);
    if (p) p.addEventListener("click", () => toast("Profil belum aktif. Fitur ini dibuat di Tahap 4.", "info"));
  }
  function searchBox(value) {
    return '<form class="search" id="searchForm" role="search" action="' + ROOT + 'pages/catalog.html">' + Icons.get("search", 20) +
      '<input type="search" name="q" id="q" placeholder="Cari pulsa, game, gift card" autocomplete="off" value="' + esc(value || "") + '" aria-label="Cari produk"></form>';
  }

  /* ---------- Carousel banner ---------- */
  function carousel(el) {
    const list = C.banners.filter(b => b.active !== false).sort(byOrder);
    if (!list.length) { el.innerHTML = ""; return; }
    el.innerHTML = '<div class="car"><div class="car-track">' + list.map(b => {
      const bg = b.image ? 'background:url(' + esc(asset(b.image)) + ') center/cover' : 'background:' + esc(b.bg);
      const hasCta = b.cta && b.cta.label;
      return '<div class="slide" style="' + bg + '"><div class="slide-ic">' + Icons.get(b.icon || "tag", 54) + '</div><div class="slide-tx"><h2>' + esc(b.title) + '</h2><p>' + esc(b.description) + '</p>' +
        (hasCta ? '<a class="btn dark sm" href="' + (b.cta.href.charAt(0) === "#" ? esc(b.cta.href) : ROOT + esc(b.cta.href)) + '">' + esc(b.cta.label) + '</a>' : '') + '</div></div>';
    }).join("") + '</div><div class="dots" role="tablist">' + list.map((b, i) => '<button class="d' + (i ? '' : ' on') + '" data-i="' + i + '" aria-label="Banner ' + (i + 1) + '"></button>').join("") + '</div></div>';
    const car = $(".car", el), track = $(".car-track", el), dots = el.querySelectorAll(".d");
    let i = 0, timer, sx = null;
    const go = n => { i = (n + list.length) % list.length; track.style.transform = "translateX(" + (-100 * i) + "%)"; dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
    const play = () => { stop(); if (list.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => go(i + 1), 5000); };
    const stop = () => clearInterval(timer);
    dots.forEach(d => d.addEventListener("click", () => { go(+d.dataset.i); play(); }));
    car.addEventListener("pointerdown", e => { sx = e.clientX; stop(); });
    car.addEventListener("pointerup", e => { if (sx != null && Math.abs(e.clientX - sx) > 40) go(i + (e.clientX < sx ? 1 : -1)); sx = null; play(); });
    car.addEventListener("mouseenter", stop); car.addEventListener("mouseleave", play);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
    play();
  }

  /* ---------- Halaman: Beranda ---------- */
  function home() {
    Nav.topbar($("#topbar")); Nav.bottom($("#bottomnav")); bindHeader();
    const services = C.services.filter(s => s.active !== false).sort(byOrder);
    const popular = Catalog.products().filter(p => p.popular);
    const recommended = Catalog.products().filter(p => p.recommended);
    $("#app").innerHTML =
      searchBox() +
      '<section class="balance"><div class="row"><span>Saldo</span><span class="badge">DEMO</span></div>' +
      '<div class="amount">' + rp(C.user.balance) + '</div><p class="note">Saldo contoh, bukan uang sungguhan.</p>' +
      '<div class="actions"><button class="btn primary sm" data-soon="Top Up">' + Icons.get("plus", 18) + 'Top up</button><button class="btn ghost sm" data-soon="Transfer">' + Icons.get("send", 18) + 'Transfer</button><button class="btn ghost sm" data-soon="Riwayat saldo">' + Icons.get("history", 18) + 'Riwayat</button></div></section>' +
      '<section id="banners"></section>' +
      '<section><div class="svc">' + services.map(s => '<a class="svc-i" href="' + ROOT + (s.product ? 'pages/product.html?id=' + encodeURIComponent(s.product) : 'pages/catalog.html' + (s.cat ? '?cat=' + encodeURIComponent(s.cat) : '')) + '"><span class="tile sm" style="--c:' + esc(C.theme.accent) + '">' + Icons.get(s.icon, 24) + '</span><span>' + esc(s.name) + '</span></a>').join("") + '</div></section>' +
      '<section><div class="sec-h"><h2>Produk populer</h2><a href="' + ROOT + 'pages/catalog.html?cat=giftcard">Semua</a></div><div class="hs" id="popular">' + skeleton(4, "w") + '</div></section>' +
      '<section><div class="sec-h"><h2>Promo</h2></div><div id="promos"></div></section>' +
      '<section><div class="sec-h"><h2>Rekomendasi</h2><a href="' + ROOT + 'pages/catalog.html">Semua</a></div><div class="grid2" id="reco">' + skeleton(4, "c") + '</div></section>' +
      '<section id="reseller" class="reseller"><h2>' + esc(C.reseller.title) + '</h2><p>' + esc(C.reseller.text) + '</p><button class="btn primary sm" data-soon="Pendaftaran reseller">Daftar reseller</button></section>' +
      '<p class="foot">' + esc(C.appName) + ' &middot; Tampilan demo, tidak ada transaksi nyata.</p>';
    carousel($("#banners"));
    $("#promos").innerHTML = C.promos.length ? C.promos.map(p => '<a class="promo" href="' + ROOT + 'pages/catalog.html?cat=' + encodeURIComponent(p.cat) + '"><span class="tile sm" style="--c:#EC4899">' + Icons.get("tag", 22) + '</span><span><strong>' + esc(p.title) + '</strong><small>' + esc(p.text) + '</small></span>' + Icons.get("chevron", 18) + '</a>').join("") : empty("Belum ada promo", "Promo terbaru akan tampil di sini.");
    later(() => {
      $("#popular").innerHTML = popular.length ? popular.map(productCard).join("") : empty("Belum ada produk populer", "Tandai produk sebagai populer di konfigurasi.");
      $("#reco").innerHTML = recommended.length ? recommended.map(productCard).join("") : empty("Belum ada rekomendasi", "Tandai produk sebagai rekomendasi di konfigurasi.");
    });
    $("#searchForm").addEventListener("submit", e => { if (!$("#q").value.trim()) { e.preventDefault(); toast("Ketik kata kunci dulu.", "error"); } });
    document.addEventListener("click", e => { const b = e.target.closest("[data-soon]"); if (b) toast(b.dataset.soon + " belum aktif. Fitur ini dibuat di Tahap 4.", "info"); });
  }

  /* ---------- Halaman: Katalog ---------- */
  function catalog() {
    Nav.topbar($("#topbar"), { back: true, title: "Katalog" }); Nav.bottom($("#bottomnav"));
    const params = new URLSearchParams(location.search);
    let q = params.get("q") || "", cat = params.get("cat") || "";
    if (cat && !Catalog.categories().some(c => c.id === cat)) cat = "";
    const cats = Catalog.categories();
    $("#app").innerHTML = searchBox(q) +
      '<div class="chips" id="chips"></div><div id="list"></div>';
    function sync() { const u = new URLSearchParams(); if (q) u.set("q", q); if (cat) u.set("cat", cat); history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); }
    function chips() {
      $("#chips").innerHTML = [{ id: "", name: "Semua" }].concat(cats).map(c => '<button class="chip' + (c.id === cat ? ' on' : '') + '" data-c="' + esc(c.id) + '">' + esc(c.name) + '</button>').join("");
    }
    function render() {
      const res = Catalog.search(q, cat);
      if (!res.length) { $("#list").innerHTML = empty("Produk tidak ditemukan", q ? 'Tidak ada hasil untuk "' + q + '". Coba kata kunci lain.' : "Kategori ini belum punya produk."); return; }
      const groups = {};
      res.forEach(p => (groups[p.categoryId] = groups[p.categoryId] || []).push(p));
      $("#list").innerHTML = cats.filter(c => groups[c.id]).map(c =>
        '<section><div class="sec-h"><h2>' + esc(c.name) + '</h2></div><p class="sub">' + esc(c.desc || "") + '</p><div class="grid2">' + groups[c.id].map(productCard).join("") + '</div></section>').join("");
    }
    chips(); $("#list").innerHTML = '<div class="grid2">' + skeleton(4, "c") + '</div>'; later(render, 250);
    $("#chips").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; chips(); sync(); render(); });
    const inp = $("#q"); let t;
    inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { q = inp.value; sync(); render(); }, 200); });
    $("#searchForm").addEventListener("submit", e => { e.preventDefault(); q = inp.value; sync(); render(); });
  }

  /* ---------- Halaman: Detail produk ---------- */
  function product() {
    Nav.topbar($("#topbar"), { back: true, title: "Detail produk" }); Nav.bottom($("#bottomnav"));
    const id = new URLSearchParams(location.search).get("id");
    const p = id ? Catalog.find(id) : null;
    if (!p) { $("#app").innerHTML = empty("Produk tidak ditemukan", "Tautan ini tidak cocok dengan produk mana pun. Pilih produk dari katalog.") + '<a class="btn primary" href="' + ROOT + 'pages/catalog.html">Buka katalog</a>'; return; }
    document.title = p.name + " - " + C.appName;
    let sel = -1;
    $("#app").innerHTML =
      '<section class="phead">' + tile(p, "lg") + '<div><h2>' + esc(p.name) + '</h2><small>' + esc(p.categoryName) + '</small></div></section>' +
      '<p class="desc">' + esc(p.desc) + '</p>' +
      (p.target ? '<label class="field"><span>' + esc(p.target.label) + '</span><input id="target" inputmode="text" autocomplete="off" placeholder="' + esc(p.target.placeholder) + '"><em class="err" id="targetErr" hidden></em></label>' : '') +
      '<div class="sec-h"><h2>Pilih nominal</h2><span class="badge">Harga contoh</span></div>' +
      (p.variants.length ? '<div class="vars" id="vars">' + p.variants.map((v, i) => '<button class="var" data-i="' + i + '"><strong>' + esc(v.label) + '</strong><small>' + rp(v.price) + '</small></button>').join("") + '</div><em class="err" id="varErr" hidden>Pilih salah satu nominal.</em>'
        : empty("Harga belum tersedia", "Daftar nominal dan harga akan diambil dari distributor setelah backend tersedia.")) +
      '<button class="btn primary block" id="buy">Lanjut pesan</button>' +
      '<p class="note">Pesanan belum bisa diproses. Pembayaran dan pengiriman produk butuh backend dan payment gateway (Tahap 5).</p>';
    const vars = $("#vars");
    if (vars) vars.addEventListener("click", e => { const b = e.target.closest(".var"); if (!b) return; sel = +b.dataset.i; vars.querySelectorAll(".var").forEach(x => x.classList.toggle("on", x === b)); $("#varErr").hidden = true; });
    const tg = $("#target"); if (tg) tg.addEventListener("input", () => { $("#targetErr").hidden = true; });
    $("#buy").addEventListener("click", () => {
      let ok = true;
      if (p.target) { const re = new RegExp(p.target.pattern); if (!re.test(tg.value.trim())) { const er = $("#targetErr"); er.textContent = p.target.error; er.hidden = false; tg.focus(); ok = false; } }
      if (p.variants.length && sel < 0) { $("#varErr").hidden = false; ok = false; }
      if (!p.variants.length) { toast("Produk ini belum punya harga. Tunggu integrasi distributor.", "error"); return; }
      if (!ok) return;
      const v = p.variants[sel];
      modal({
        title: "Konfirmasi pesanan",
        html: '<dl class="sum"><dt>Produk</dt><dd>' + esc(p.name) + '</dd><dt>Nominal</dt><dd>' + esc(v.label) + '</dd>' + (p.target ? '<dt>' + esc(p.target.label) + '</dt><dd>' + esc(tg.value.trim()) + '</dd>' : '') + '<dt>Harga contoh</dt><dd>' + rp(v.price) + '</dd></dl>' +
          '<p class="warn">Tidak ada transaksi yang dibuat dan tidak ada saldo yang dipotong. Checkout aktif setelah backend tersedia.</p>',
        actions: [{ label: "Mengerti", kind: "primary" }]
      });
    });
  }

  function init() {
    Store.applyOverrides(C);
    applyTheme();
    ({ home: home, catalog: catalog, product: product }[PAGE] || function () {})();
  }
  document.addEventListener("DOMContentLoaded", init);
  return { esc: esc, asset: asset, toast: toast, modal: modal, rp: rp };
})();
