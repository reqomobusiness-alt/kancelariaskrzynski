var ROOT = document.currentScript.src.replace(/assets\/js\/app\.js.*$/, "");
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  var toggleLabel = document.querySelector(".nav-toggle-label");
  var sub = document.querySelector(".has-sub");
  var subBtn = document.querySelector(".sub-toggle");

  var navClose = document.querySelector(".nav-close");
  var drawer = window.matchMedia("(max-width: 62rem)");

  function setNav(open) {
    nav.classList.toggle("open", open);
    document.documentElement.classList.toggle("nav-lock", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (toggleLabel) toggleLabel.textContent = open ? "Zamknij" : "Menu";
    document.querySelectorAll("main, footer, .mbar").forEach(function (el) {
      el.inert = open;
    });
  }

  function closeNav() {
    setNav(false);
    toggle.focus();
  }

  function setSub(open) {
    sub.classList.toggle("open", open);
    subBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("open"));
      if (nav.classList.contains("open") && navClose) navClose.focus();
    });
    if (navClose) navClose.addEventListener("click", closeNav);
    var backdrop = document.querySelector(".nav-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeNav);
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    drawer.addEventListener("change", function () {
      setNav(false);
    });
  }

  if (sub && subBtn) {
    subBtn.addEventListener("click", function () {
      setSub(!sub.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (!sub.contains(e.target) && sub.classList.contains("open")) setSub(false);
    });
    sub.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !sub.contains(e.relatedTarget) && sub.classList.contains("open")) setSub(false);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (sub && sub.classList.contains("open")) {
      setSub(false);
      subBtn.focus();
    } else if (toggle && nav && nav.classList.contains("open")) {
      setNav(false);
      toggle.focus();
    }
  });

  var tools = [{ id: "maps", label: "Mapy Google" }].concat(window.KS_TOOLS || []);
  var KEY = "ks_consent";
  var dialog = document.getElementById("consent-dialog");
  var body = document.getElementById("consent-body");
  var banner = document.getElementById("consent-banner");

  function readChoice() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch (e) {}
  }

  function showMaps(allowed) {
    document.querySelectorAll(".map-box").forEach(function (box) {
      var frame = box.querySelector("iframe");
      var off = box.querySelector("button");
      if (allowed) {
        if (frame) return;
        frame = document.createElement("iframe");
        frame.className = "map";
        frame.src = box.getAttribute("data-src");
        frame.title = box.getAttribute("data-title");
        frame.referrerPolicy = "no-referrer-when-downgrade";
        box.textContent = "";
        box.appendChild(frame);
      } else if (!off) {
        off = document.createElement("button");
        off.type = "button";
        off.className = "btn btn-secondary";
        off.textContent = "Włącz mapę";
        off.addEventListener("click", function () {
          var choice = readChoice() || {};
          choice.maps = true;
          saveChoice(choice);
          loadTools(choice);
        });
        box.textContent = "";
        box.appendChild(off);
      }
    });
  }

  function loadTools(choice) {
    showMaps(!choice || choice.maps !== false);
    tools.forEach(function (t) {
      if (t.src && choice && choice[t.id] && !document.getElementById("tool-" + t.id)) {
        var s = document.createElement("script");
        s.id = "tool-" + t.id;
        s.src = t.src;
        s.async = true;
        document.head.appendChild(s);
      }
    });
  }

  function renderDialog() {
    if (!body) return;
    if (!tools.length) {
      body.innerHTML = "<p>Strona nie używa obecnie cookies analitycznych ani reklamowych. Szczegóły w <a href=\"" + ROOT + "polityka-cookies/index.html\">polityce cookies</a>.</p>";
      return;
    }
    var cur = readChoice() || { maps: true };
    var html = "<p>Wybierz, na jakie narzędzia opcjonalne się zgadzasz.</p>";
    tools.forEach(function (t) {
      html += "<p><label><input type=\"checkbox\" data-tool=\"" + t.id + "\"" + (cur[t.id] ? " checked" : "") + "> " + t.label + "</label></p>";
    });
    html += "<p><button type=\"button\" class=\"btn btn-primary\" id=\"consent-save\">Zapisz wybór</button></p>";
    body.innerHTML = html;
    document.getElementById("consent-save").addEventListener("click", function () {
      var choice = {};
      body.querySelectorAll("[data-tool]").forEach(function (c) {
        choice[c.getAttribute("data-tool")] = c.checked;
      });
      saveChoice(choice);
      loadTools(choice);
      if (banner) banner.hidden = true;
      dialog.close();
    });
  }

  document.querySelectorAll(".js-open-consent").forEach(function (b) {
    b.addEventListener("click", function () {
      renderDialog();
      if (dialog && dialog.showModal) dialog.showModal();
    });
  });

  var existing = readChoice();
  if (tools.length && !existing && banner) {
    showMaps(true);
    banner.hidden = false;
    banner.innerHTML = "<p>Mapy Google na tej stronie mogą zapisywać pliki cookies. Możesz je wyłączyć. <a href=\"" + ROOT + "polityka-cookies/index.html\">Polityka cookies</a>.</p><div class=\"consent-actions\"><button type=\"button\" class=\"btn btn-primary\" data-act=\"all\">Akceptuj</button><button type=\"button\" class=\"btn btn-secondary\" data-act=\"none\">Odrzuć</button><button type=\"button\" class=\"btn btn-secondary\" data-act=\"set\">Ustawienia</button></div>";
    banner.addEventListener("click", function (e) {
      var act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act) return;
      if (act === "set") {
        renderDialog();
        dialog.showModal();
        return;
      }
      var choice = {};
      tools.forEach(function (t) {
        choice[t.id] = act === "all";
      });
      saveChoice(choice);
      loadTools(choice);
      banner.hidden = true;
    });
  } else {
    loadTools(existing);
  }
})();

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var doc = document.documentElement;
  var groups = [
    [".svc", "fx-tile"],
    [".case", "fx-case"],
    [".points li, .steps-row li, .wide, .figures li", "fx-tile"],
    [".persons li, .org-card, .boss", "fx-person"],
    [".faq .acc", "fx-acc"],
    ["form.form", "fx-form"],
    ["main h2", "fx-title"]
  ];
  var items = [];
  groups.forEach(function (group) {
    document.querySelectorAll(group[0]).forEach(function (el) {
      if (group[1] === "fx-title" && el.closest("form, .team-scene, .svc, .faq summary, .case, .wide")) return;
      el.classList.add(group[1]);
      items.push(el);
    });
  });
  var scene = document.querySelector(".team-scene");
  var wide = window.matchMedia("(min-width: 48rem)");
  var tall = window.matchMedia("(min-height: 30rem)");
  var queued = false;

  function clamp(n) {
    return Math.min(1, Math.max(0, n));
  }

  function topOf(el) {
    var y = 0;
    while (el) {
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return y;
  }

  function ease(n) {
    return 1 - Math.pow(1 - n, 3);
  }

  function set(el, value) {
    el.style.setProperty("--p", ease(value).toFixed(4));
  }

  function update() {
    queued = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var pinned = scene && tall.matches;
    var single = pinned && !wide.matches;
    doc.classList.toggle("fx-pin", !!pinned);
    doc.classList.toggle("fx-one", !!single);
    items.forEach(function (el) {
      if (pinned && scene.contains(el)) return;
      var lag = el.offsetLeft / Math.max(1, window.innerWidth) * 0.25;
      set(el, clamp((y + vh - topOf(el)) / (vh * 0.5) - lag));
    });
    if (pinned) {
      var start = topOf(scene) - vh * 0.5;
      var t = clamp((y - start) / (scene.offsetHeight - vh * 0.5));
      var people = scene.querySelectorAll(".persons li");
      people.forEach(function (el, i) {
        if (!single) {
          set(el, clamp((t - 0.08 - i * 0.22) / 0.22));
          return;
        }
        var enter = clamp((t - 0.04 - i * 0.26) / 0.12);
        var leave = i < people.length - 1 ? clamp((t - 0.26 - i * 0.26) / 0.07) : 0;
        set(el, enter * (1 - leave));
      });
      set(scene.querySelector(".team-more"), clamp((t - 0.76) / 0.14));
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  }

  document.querySelectorAll(".svc").forEach(function (tile) {
    tile.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = tile.getBoundingClientRect();
      tile.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 22 + "deg");
      tile.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 22 + "deg");
    });
    tile.addEventListener("pointerleave", function () {
      tile.style.removeProperty("--rx");
      tile.style.removeProperty("--ry");
    });
  });

  doc.classList.add("js", "fx");
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  document.addEventListener("toggle", queue, true);
  update();
})();

(function () {
  var TYPES = /\.(pdf|docx?|png|jpe?g)$/i;
  var MAX_FILES = 5;
  var MAX_BYTES = 15 * 1024 * 1024;
  var FAIL = "Nie udało się wysłać wiadomości. Napisz bezpośrednio na adres email kancelarii.";

  function setup(form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector(".form-send");
    form.elements.ts.value = String(Date.now());

    function check() {
      form.querySelectorAll(".err").forEach(function (n) {
        n.remove();
      });
      form.querySelectorAll("[aria-invalid]").forEach(function (n) {
        n.removeAttribute("aria-invalid");
      });
      var first = null;
      function bad(input, text) {
        var p = document.createElement("span");
        p.className = "err";
        p.id = input.id + "-err";
        p.textContent = text;
        input.setAttribute("aria-invalid", "true");
        input.parentNode.appendChild(p);
        if (!first) first = input;
      }
      var f = form.elements;
      if (f.name.value.trim().length < 2) bad(f.name, "Podaj imię i nazwisko.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad(f.email, "Podaj poprawny adres email.");
      if (f.message.value.trim().length < 10) bad(f.message, "Opisz sprawę w co najmniej 10 znakach.");
      var input = form.querySelector("input[type=file]");
      var files = Array.prototype.slice.call(input.files);
      var size = files.reduce(function (sum, x) {
        return sum + x.size;
      }, 0);
      if (files.length > MAX_FILES) bad(input, "Możesz dołączyć najwyżej 5 plików.");
      else if (files.some(function (x) { return !TYPES.test(x.name); })) bad(input, "Dozwolone są pliki PDF, DOC, DOCX, PNG i JPG.");
      else if (size > MAX_BYTES) bad(input, "Załączniki są za duże. Łącznie mogą mieć do 15 MB.");
      if (!f.consent.checked) bad(f.consent, "Zaznacz zgodę, aby wysłać formularz.");
      if (first) first.focus();
      return !first;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status";
      status.textContent = "";
      if (!check()) return;
      if (form.hasAttribute("data-demo")) {
        status.textContent = form.getAttribute("data-demo");
        return;
      }
      button.disabled = true;
      status.textContent = "Wysyłanie…";
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          return r.json().then(function (j) {
            if (r.ok && j.ok) {
              window.location.href = ROOT + "dziekujemy/index.html";
              return;
            }
            throw new Error(j.error || FAIL);
          });
        })
        .catch(function (err) {
          status.className = "form-status bad";
          status.textContent = err instanceof TypeError || err instanceof SyntaxError ? FAIL : err.message;
          button.disabled = false;
        });
    });
  }

  document.querySelectorAll("form.form").forEach(setup);

  var topics = document.querySelectorAll(".topic");
  if (!topics.length) return;
  var panels = document.querySelectorAll(".panel");

  function open(id, move) {
    panels.forEach(function (p) {
      p.hidden = p.id !== id;
    });
    topics.forEach(function (a) {
      if (a.hash === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    var panel = document.getElementById(id);
    if (!panel || !move) return;
    panel.querySelector("h2").focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  topics.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      open(a.hash.slice(1), true);
    });
  });
  open(window.location.hash.slice(1), false);
})();

(function () {
  var box = document.querySelector(".hero-slides");
  if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var slides = box.querySelectorAll(".hero-img");
  if (slides.length < 2) return;
  var current = 0;

  function next() {
    var from = slides[current];
    current = (current + 1) % slides.length;
    var to = slides[current];
    box.classList.remove("moving");
    slides.forEach(function (s) {
      if (s !== from) s.classList.remove("is-out");
    });
    void box.offsetWidth;
    box.classList.add("moving");
    from.classList.remove("is-on");
    from.classList.add("is-out");
    to.classList.add("is-on");
    slides[(current + 1) % slides.length].loading = "eager";
  }

  slides[1].loading = "eager";
  window.setInterval(next, 10000);
})();
