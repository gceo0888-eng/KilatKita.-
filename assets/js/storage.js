/* Penyimpanan lokal aman. localStorage hanya tersimpan di browser/perangkat ini. */
const Store = (function () {
  const mem = {};
  const KEY = "kilatkita:";
  function ok() { try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); return true; } catch (e) { return false; } }
  const hasLS = ok();
  return {
    get(k, fallback) {
      try {
        const raw = hasLS ? localStorage.getItem(KEY + k) : mem[k];
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(k, v) {
      const raw = JSON.stringify(v);
      try { if (hasLS) localStorage.setItem(KEY + k, raw); else mem[k] = raw; return true; } catch (e) { return false; }
    },
    remove(k) { try { if (hasLS) localStorage.removeItem(KEY + k); else delete mem[k]; } catch (e) {} },
    /* Menimpa APP_CONFIG dengan pengaturan lokal dari panel admin (Tahap 2-3) */
    applyOverrides(cfg) {
      const o = this.get("overrides", null);
      if (!o || typeof o !== "object") return;
      ["appName", "tagline", "description", "logo", "favicon"].forEach(k => { if (typeof o[k] === "string" && o[k]) cfg[k] = o[k]; });
      if (o.theme && typeof o.theme === "object") cfg.theme = Object.assign({}, cfg.theme, o.theme);
      ["banners", "services", "categories", "promos"].forEach(k => { if (Array.isArray(o[k])) cfg[k] = o[k]; });
    }
  };
})();
