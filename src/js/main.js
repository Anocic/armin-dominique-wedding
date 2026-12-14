// Small progressive enhancements. The site works fully without this file.
(function () {
  "use strict";

  // 1. Remember the chosen language (used by the root page redirect).
  document.querySelectorAll(".lang-switch a[data-lang]").forEach(function (link) {
    link.addEventListener("click", function () {
      try { localStorage.setItem("lang", link.dataset.lang); } catch (e) {}
      // Keep the visitor on the same section when switching language.
      if (location.hash) link.href = link.href.split("#")[0] + location.hash;
    });
  });
  // Visiting a language page directly also counts as a choice.
  try { localStorage.setItem("lang", document.documentElement.lang); } catch (e) {}

  // 2. Mobile menu toggle.
  var nav = document.querySelector(".main-nav");
  var toggle = nav && nav.querySelector(".menu-toggle");
  if (toggle) {
    toggle.hidden = false;
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll(".menu a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
  }

  // 3. Countdown in days, based on the calendar date in Croatia.
  var el = document.querySelector("[data-countdown]");
  if (el) {
    try {
      var strings = JSON.parse(el.dataset.strings);
      var today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb" }).format(new Date());
      var toUTC = function (iso) { var p = iso.split("-"); return Date.UTC(+p[0], p[1] - 1, +p[2]); };
      var days = Math.round((toUTC(el.dataset.date) - toUTC(today)) / 86400000);
      var text;
      if (days > 0) {
        var form = new Intl.PluralRules(el.dataset.locale).select(days);
        var template = strings[form] || strings.other;
        var parts = template.split("{n}");
        el.textContent = "";
        el.append(parts[0]);
        var num = document.createElement("strong");
        num.textContent = days;
        el.append(num, parts[1] || "");
      } else {
        text = days === 0 ? strings.today : strings.past;
        el.textContent = text;
      }
      el.hidden = false;
    } catch (e) { /* leave hidden */ }
  }

  // 4. Gentle fade-in of cards (CSS skips this for prefers-reduced-motion).
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (item) { io.observe(item); });
  } else {
    items.forEach(function (item) { item.classList.add("is-visible"); });
  }
})();
