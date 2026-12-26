/* =========================================================================
   Client-side (soft) navigation router — keeps ONE document (and therefore the
   music controller's Audio instance) alive across page transitions, so the
   background music does not pause/restart on navigation.

   - Intercepts same-origin .html link clicks and swaps the page in place
     (History API pushState), re-running only the target page's scripts.
   - Preserves global <head> assets (fonts, music-button.css, music-controller.js).
   - Fallback: full page load on any error.

   NOTE: This keeps playback continuous because the document (and the Audio
   object inside the controller) is never destroyed.
   ========================================================================= */
(function () {
  if (window.HBWNav) return;

  const isInternalHtml = (href) => {
    if (!href || href.startsWith("#") || /^(mailto:|tel:)/.test(href)) return false;
    if (/^(https?:)?\/\//.test(href)) return false;
    try {
      const u = new URL(href, location.href);
      return u.origin === location.origin && /\.html?$/i.test(u.pathname);
    } catch (e) { return false; }
  };

  function runScript(el) {
    if (!el) return;
    if (el.src) {
      const s = document.createElement("script");
      const isModule = el.type === "module";
      if (isModule) s.type = "module";
      s.src = el.src + (el.src.includes("?") ? "&" : "?") + "_nav=" + Date.now();
      document.body.appendChild(s);
    } else if (el.innerHTML && el.innerHTML.trim()) {
      const s = document.createElement("script");
      if (el.type === "module") s.type = "module";
      s.textContent = el.innerHTML;
      document.body.appendChild(s);
    }
  }

  async function loadPage(url, push) {
    const abs = new URL(url, location.href);
    if (abs.origin !== location.origin || !/\.html?$/i.test(abs.pathname)) {
      location.href = abs.href; return;
    }
    try {
      const res = await fetch(abs.href, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const doc = new DOMParser().parseFromString(await res.text(), "text/html");

      if (doc.title) document.title = doc.title;

      // --- stylesheets: keep global (music-button.css + fonts), replace page CSS ---
      const isGlobal = (el) => el.hasAttribute("data-music-global") || /(^|\/)music-button\.css$/.test(el.getAttribute("href") || "") || /fonts\.googleapis/.test(el.getAttribute("href") || "");
      Array.from(document.querySelectorAll('link[rel=stylesheet]')).forEach((l) => { if (!isGlobal(l)) l.remove(); });
      Array.from(doc.querySelectorAll('link[rel=stylesheet]')).forEach((l) => {
        if (isGlobal(l)) return; // already present
        document.head.appendChild(l.cloneNode());
      });

      // --- swap body ---
      document.body.innerHTML = doc.body.innerHTML;

      // re-run the target page's scripts (skip global music controller + router)
      Array.from(doc.querySelectorAll("script")).forEach((el) => {
        const src = el.src || "";
        if (/music-controller\.js|router\.js$/.test(src)) return;
        runScript(el);
      });

      // --- re-attach music toggle (Audio object survives; document not unloaded) ---
      if (window.BirthdayMusic && typeof window.BirthdayMusic.rehydrate === "function") {
        window.BirthdayMusic.rehydrate();
      }
      window.scrollTo(0, 0);

      if (push) history.pushState({ page: abs.pathname + abs.search }, "", abs.href);
    } catch (e) {
      location.href = abs.href; // safe fallback
    }
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || !isInternalHtml(a.getAttribute("href"))) return;
    e.preventDefault();
    loadPage(a.getAttribute("href"), true);
  });

  window.addEventListener("popstate", () => loadPage(location.href, false));

  window.HBWNav = {
    to(url) { loadPage(url, true); },
    reload() { location.href = location.href; }
  };
})();