/* ERP Theme controls: Google Translate, light/dark mode and mobile mode.
 * Preferences are stored in this browser's localStorage only. */
(function () {
  if (window.__erpThemeLoaded) return;
  window.__erpThemeLoaded = true;

  var KEY = "erp_theme_prefs";
  var LANGS = [
    ["en", "English"], ["ar", "Arabic"], ["bn", "Bengali"], ["zh-CN", "Chinese (Simplified)"],
    ["fr", "French"], ["de", "German"], ["hi", "Hindi"], ["id", "Indonesian"],
    ["ms", "Malay"], ["ur", "Urdu"]
  ];

  function prefs() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage may be blocked */ }
  }

  function applyPrefs() {
    var p = prefs();
    document.documentElement.setAttribute("data-erp-theme", p.dark ? "dark" : "light");
    document.body && document.body.classList.toggle("erp-mobile", !!p.mobile);
  }

  function currentLang() {
    var m = document.cookie.match(/(?:^|; )googtrans=\/[^\/]*\/([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "en";
  }

  function setLang(lang) {
    var value = "/en/" + lang;
    document.cookie = "googtrans=" + value + "; path=/";
    document.cookie = "googtrans=" + value + "; path=/; domain=" + location.hostname;
    location.reload();
  }

  function loadTranslate() {
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "erp_theme_translate_host");
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    document.head.appendChild(s);
  }

  function button(label, title, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "erp-theme-btn";
    b.textContent = label;
    b.title = title;
    b.addEventListener("click", onClick);
    return b;
  }

  function buildToolbar(withTranslate) {
    if (document.getElementById("erp-theme-toolbar")) return;
    var bar = document.createElement("div");
    bar.id = "erp-theme-toolbar";

    var sel = document.createElement("select");
    sel.className = "erp-theme-select";
    sel.setAttribute("aria-label", "Translate page");
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l[0];
      o.textContent = l[1];
      if (l[0] === currentLang()) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () { setLang(sel.value); });

    var host = document.createElement("div");
    host.id = "erp_theme_translate_host";
    host.style.display = "none";

    if (withTranslate) bar.appendChild(sel);
    var pNow = prefs();
    bar.appendChild(button(pNow.dark ? "Light" : "Dark", "Toggle light and dark mode", function () {
      var p = prefs(); p.dark = !p.dark; save(p); applyPrefs();
      this.textContent = p.dark ? "Light" : "Dark";
    }));
    bar.appendChild(button(pNow.mobile ? "Desktop" : "Mobile", "Toggle mobile layout", function () {
      var p = prefs(); p.mobile = !p.mobile; save(p); applyPrefs();
      this.textContent = p.mobile ? "Desktop" : "Mobile";
    }));
    if (withTranslate) bar.appendChild(host);
    document.body.appendChild(bar);
  }

  // Google Translate is only offered on the login and public pages, so Desk
  // record text (customers, suppliers, amounts) is never sent to Google.
  function onDesk() {
    return location.pathname === "/app" || location.pathname.indexOf("/app/") === 0;
  }

  function init() {
    applyPrefs();
    buildToolbar(!onDesk());
    if (!onDesk()) loadTranslate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
