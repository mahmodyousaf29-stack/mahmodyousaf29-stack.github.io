"use strict";
(function () {
  var WA = "201157364892";
  var MSG = "أهلاً محمود، شفت البورتفوليو وحابب أتكلم عن شغل.";

  function waLink(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text || MSG);
  }
  ["waTop", "waBig", "waFloat"].forEach(function (id) {
    var e = document.getElementById(id);
    if (e) e.href = waLink();
  });
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- work data ---------- */
  var FALLBACK = [{
    id: "khatwa-oman", title: "ريل خطوة — الدراسة في عُمان", client: "خطوة | Step",
    tag: "ريل", src: "reel1.mp4", poster: "reel1.jpg", duration: "0:45"
  }];

  var works = FALLBACK;
  var grid = document.getElementById("grid");
  var countEl = document.getElementById("count");
  var filtersEl = document.getElementById("filters");
  var current = "all";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    if (!grid) return;
    var list = works.filter(function (w) { return current === "all" || w.tag === current; });
    grid.innerHTML = "";
    grid.classList.toggle("one", list.length === 1);
    if (!list.length) {
      var d = document.createElement("div");
      d.className = "empty";
      d.textContent = "مفيش شغل في التصنيف ده لسه.";
      d.style.gridColumn = "1 / -1";
      grid.appendChild(d);
    }
    list.forEach(function (w) {
      var el = document.createElement("div");
      el.className = "card";
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.innerHTML =
        '<div class="thumb"><img loading="lazy" src="' + esc(w.poster) + '" alt="' + esc(w.title) + '">' +
        '<div class="play"><i></i></div>' +
        (w.tag ? '<div class="tagpill">' + esc(w.tag) + "</div>" : "") +
        (w.duration ? '<div class="dur">' + esc(w.duration) + "</div>" : "") +
        "</div>" +
        '<div class="meta"><b>' + esc(w.title) + "</b><small>" + esc(w.client || "") + "</small></div>";
      el.addEventListener("click", function () { openPlayer(w); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPlayer(w); }
      });
      grid.appendChild(el);
    });
    if (countEl) countEl.textContent = list.length + " شغل";
  }

  if (filtersEl) {
    filtersEl.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      current = b.getAttribute("data-f");
      [].forEach.call(filtersEl.querySelectorAll("button"), function (x) {
        x.classList.toggle("on", x === b);
      });
      render();
    });
  }

  /* ---------- player ---------- */
  var ov = document.getElementById("ov");
  var pv = document.getElementById("pv");
  var cap = document.getElementById("cap");

  function openPlayer(w) {
    if (!ov || !pv) return;
    pv.src = w.src;
    if (w.poster) pv.poster = w.poster; else pv.removeAttribute("poster");
    if (cap) cap.textContent = w.title + (w.client ? " — " + w.client : "");
    ov.classList.add("on");
    document.body.style.overflow = "hidden";
    var p = pv.play();
    if (p && p.catch) p.catch(function () {});
  }
  function closePlayer() {
    if (!ov || !pv) return;
    pv.pause();
    pv.removeAttribute("src");
    pv.load();
    ov.classList.remove("on");
    document.body.style.overflow = "";
  }
  if (ov) {
    ov.addEventListener("click", function (e) { if (e.target === ov) closePlayer(); });
    var c = document.getElementById("ovClose");
    if (c) c.addEventListener("click", closePlayer);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePlayer(); });
  }

  /* ---------- contact form -> whatsapp ---------- */
  var form = document.getElementById("cform");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("f-name").value || "").trim();
      var type = document.getElementById("f-type").value;
      var budget = (document.getElementById("f-budget").value || "").trim();
      var msg = (document.getElementById("f-msg").value || "").trim();
      var t = "أهلاً محمود، أنا " + (name || "—") + ".\n" +
        "نوع الشغل: " + type + "\n" +
        (budget ? "الميزانية: " + budget + "\n" : "") +
        (msg ? "\n" + msg : "");
      window.open(waLink(t), "_blank", "noopener");
    });
  }

  /* ---------- load works.json ---------- */
  function load() {
    fetch("works.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (data) {
        if (Array.isArray(data) && data.length) { works = data; }
      })
      .catch(function () { /* keep fallback */ })
      .then(render);
  }
  load();
})();
