/* Navigasi: header dan navigasi bawah. */
const Nav = (function () {
  const ROOT = document.body.dataset.root || "";
  const PAGE = document.body.dataset.page;
  function topbar(el, opts) {
    opts = opts || {};
    if (opts.back) {
      el.innerHTML =
        '<button class="icon-btn" id="btnBack" aria-label="Kembali">' + Icons.get("back", 22) + '</button>' +
        '<h1 class="topbar-title">' + App.esc(opts.title) + '</h1><span class="topbar-space"></span>';
      document.getElementById("btnBack").addEventListener("click", function () {
        if (document.referrer && history.length > 1) history.back(); else location.href = ROOT + "pages/catalog.html";
      });
      return;
    }
    el.innerHTML =
      '<a class="brand" href="' + ROOT + 'index.html" aria-label="' + App.esc(APP_CONFIG.appName) + ' beranda">' +
      '<img class="brand-logo" src="' + App.asset(APP_CONFIG.logo) + '" alt="" width="32" height="32">' +
      '<span class="brand-name">' + App.esc(APP_CONFIG.appName) + '</span></a>' +
      '<button class="icon-btn" id="btnBell" aria-label="Notifikasi">' + Icons.get("bell", 22) + '<i class="dot"></i></button>' +
      '<button class="icon-btn avatar" id="btnProfile" aria-label="Profil">' + Icons.get("user", 20) + '</button>';
  }
  function bottom(el) {
    el.innerHTML = APP_CONFIG.nav.map(function (n) {
      const on = n.id === PAGE ? ' aria-current="page" class="on"' : '';
      return '<a href="' + ROOT + n.href + '" data-ready="' + n.ready + '" data-label="' + App.esc(n.label) + '"' + on + '>' +
        Icons.get(n.icon, 22) + '<span>' + App.esc(n.label) + '</span></a>';
    }).join("");
    el.addEventListener("click", function (e) {
      const a = e.target.closest("a");
      if (a && a.dataset.ready === "false") {
        e.preventDefault();
        App.toast(a.dataset.label + " belum aktif. Fitur ini dibuat di Tahap 4.", "info");
      }
    });
  }
  return { topbar: topbar, bottom: bottom };
})();
