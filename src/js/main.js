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

  // 4. RSVP form: add/remove people, then post everything to Google Forms in the background.
  //    Without JavaScript the form still posts directly to Google (one person only).
  var form = document.querySelector("[data-rsvp]");
  if (form) {
    var list = form.querySelector("[data-people]");
    var template = form.querySelector("[data-person-template]");
    var addBtn = form.querySelector("[data-add]");
    var fields = JSON.parse(form.dataset.fields || "{}");
    var counter = 1;

    var renumber = function () {
      var people = list.querySelectorAll("[data-person]");
      people.forEach(function (person, i) {
        var n = i + 1;
        person.querySelector("[data-person-title]").textContent = form.dataset.personLabel.replace("{n}", n);
        var remove = person.querySelector("[data-remove]");
        remove.textContent = form.dataset.removeLabel.replace("{n}", n);
        remove.hidden = people.length === 1;
      });
    };

    addBtn.hidden = false;
    addBtn.addEventListener("click", function () {
      counter += 1;
      var html = template.innerHTML.replace(/__N__/g, "x" + counter);
      list.insertAdjacentHTML("beforeend", html);
      renumber();
      list.lastElementChild.querySelector("[data-name]").focus();
    });
    list.addEventListener("click", function (e) {
      var remove = e.target.closest("[data-remove]");
      if (!remove) return;
      remove.closest("[data-person]").remove();
      renumber();
      list.querySelector("[data-name]").focus();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.dataset.ready !== "true") return;
      var submit = form.querySelector("[data-submit]");
      var error = form.querySelector("[data-error]");
      var label = submit.textContent;

      // Combine all people into one "names", one "diets" and one "emails" answer.
      var people = Array.prototype.map.call(list.querySelectorAll("[data-person]"), function (p) {
        var email = p.querySelector("[data-email]");
        return {
          name: p.querySelector("[data-name]").value.trim(),
          diet: p.querySelector("[data-diet]").value.trim(),
          email: email ? email.value.trim() : ""
        };
      }).filter(function (p) { return p.name; });

      var data = new FormData(form);
      data.delete(fields.names);
      data.delete(fields.diets);
      if (fields.emails) data.delete(fields.emails);
      data.append(fields.names, people.map(function (p) { return p.name; }).join("\n"));
      if (fields.diets) {
        data.append(fields.diets, people.map(function (p) { return p.name + ": " + (p.diet || "-"); }).join("\n"));
      }
      if (fields.emails) {
        data.append(fields.emails, people.map(function (p) { return p.name + ": " + (p.email || "-"); }).join("\n"));
      }

      submit.disabled = true;
      submit.textContent = submit.dataset.sending;
      error.hidden = true;

      fetch(form.action, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) })
        .then(function () {
          // no-cors gives an opaque response: a network success is the best signal we get.
          form.hidden = true;
          var thanks = document.querySelector("[data-thanks]");
          thanks.hidden = false;
          thanks.focus();
        })
        .catch(function () {
          error.hidden = false;
          submit.disabled = false;
          submit.textContent = label;
        });
    });
  }

  // 5. Links to a FAQ item (e.g. #faq-holiday) open that question.
  var openTarget = function () {
    var target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target && target.tagName === "DETAILS") target.open = true;
  };
  window.addEventListener("hashchange", openTarget);
  openTarget();

  // 6. Gentle fade-in of cards (CSS skips this for prefers-reduced-motion).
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
