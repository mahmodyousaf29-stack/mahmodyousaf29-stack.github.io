"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DEFAULT = {
    brand: { name: "محمود يوسف", tagline: "مونتير فيديو", logo: "assets/logo-mark.png" },
    hero: {
      kicker: "متاح لمشاريع جديدة",
      title: "مونتاج يخلّي\nالفيديو يوقف السكرول",
      text: "مونتير فيديو — ريلز وإعلانات وموشن جرافيك. شغل جاهز للنشر، سريع الإيقاع، وبصوت وصورة نضيفين.",
      video: "", poster: "", image: "assets/hero-brand.png",
      cta1: { label: "شوف الشغل", href: "#work" },
      cta2: { label: "عني أكتر", href: "about.html" }
    },
    strip: ["ريلز ٩:١٦", "إعلانات سوشيال", "موشن جرافيك بالبراند", "مونتاج طويل", "كابشن متحرك"],
    work: {
      title: "الشغل", sub: "اختار تصنيف وشوف القطع. دوس على أي كارت يتفرج.",
      categories: [{ key: "ريل", label: "ريلز" }, { key: "إعلان", label: "إعلانات" }, { key: "موشن", label: "موشن" }],
      showreel: { label: "تحميل الشوريل", file: "" },
      items: []
    },
    services: {
      title: "بعمل إيه",
      items: [
        { title: "ريلز وإعلانات سوشيال", text: "مونتاج ٩:١٦ سريع الإيقاع، كابشن متحرك، ساوند ديزاين، وتصدير جاهز للنشر." },
        { title: "موشن جرافيك بالبراند", text: "لوجو وألوان وخطوط البراند في أنيميشن نضيف، من غير ما يبان رخيص." },
        { title: "مونتاج طويل", text: "يوتيوب ومحتوى تعليمي: إيقاع، سرد، وتنظيف صوت." }
      ]
    },
    clients: { title: "بيشتغل مع", note: "", items: [] },
    about: {
      title: "محمود يوسف",
      paras: [
        "مونتير فيديو مستقل. بشتغل مع براندات وشركات وأفراد على ريلز وإعلانات السوشيال، وموشن جرافيك بالبراند، ومونتاج المحتوى الطويل.",
        "شغلي بيقوم على حاجتين: إيقاع يخلّي الواحد ما يسحبش الشاشة، وصورة وصوت نضيفين من غير أي حاجة بتبان رخيصة.",
        "بشتغل على المشروع من الفكرة لحد التصدير، وبسلّم جاهز للنشر على أي منصة."
      ],
      facts: [
        { k: "الشغل", v: "ريلز ٩:١٦ · إعلانات سوشيال · موشن جرافيك · مونتاج طويل" },
        { k: "التسليم", v: "ملفات جاهزة للنشر على أي منصة، بالمقاسات اللي تحتاجها" },
        { k: "طريقة الشغل", v: "تفاصيل واضحة من الأول، تسليم في الميعاد، وتعديلات لحد ما توصل للشكل اللي في دماغك" }
      ]
    },
    contact: {
      title: "عندك فيديو محتاج مونتاج؟",
      text: "ابعتلي تفاصيل المشروع وأنا برد عليك بسرعة. لو مستعجل، الواتساب أسرع.",
      whatsapp: "201157364892",
      waMessage: "أهلاً محمود، شفت البورتفوليو وحابب أتكلم عن شغل.",
      formTypes: ["ريل / ستوري", "إعلان سوشيال", "موشن جرافيك", "فيديو طويل (يوتيوب)", "حاجة تانية"],
      formNote: "الرسالة بتتجمّع وتفتح في واتساب — مفيش تسجيل ولا بيانات بتتحفظ هنا."
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(obj, path, fb) {
    var cur = obj;
    var parts = path.split(".");
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== "object") return fb;
      cur = cur[parts[i]];
    }
    return cur == null ? fb : cur;
  }
  function setText(id, v) { var e = $(id); if (e && v != null) e.textContent = v; }

  var C = DEFAULT;
  var works = [];
  var current = "all";

  /* ---------- render ---------- */
  function renderBrand(c) {
    var logo = pick(c, "brand.logo", "assets/logo-mark.png");
    ["brandLogo"].forEach(function (id) { var e = $(id); if (e) e.src = logo; });
    setText("brandName", pick(c, "brand.name", ""));
    setText("footName", pick(c, "brand.name", ""));
    setText("footTag", pick(c, "brand.tagline", ""));
    var fav = document.querySelector('link[rel="icon"]');
    if (fav && logo) { fav.href = logo; }
    if (pick(c, "brand.name", "")) document.title = pick(c, "brand.name", "") + " — " + pick(c, "brand.tagline", "");
  }

  function wa(text) {
    return "https://wa.me/" + (pick(C, "contact.whatsapp", "") || "") + "?text=" + encodeURIComponent(text || pick(C, "contact.waMessage", ""));
  }

  function renderHero(c) {
    var h = c.hero || {};
    setText("heroKicker", h.kicker);
    var t = $("heroTitle");
    if (t && h.title) t.innerHTML = esc(h.title).replace(/\n/g, "<br>");
    setText("heroText", h.text);
    var box = $("heroMedia");
    if (box) {
      if (h.video) {
        box.innerHTML = '<div class="frame"><video id="heroVideo" src="' + esc(h.video) + '"' +
          (h.poster ? ' poster="' + esc(h.poster) + '"' : "") +
          ' autoplay muted loop playsinline preload="auto"></video><div class="glow"></div></div>';
      } else {
        var img = h.image || pick(C, "brand.logo", "assets/logo-mark.png");
        box.innerHTML = '<div class="plate"><img class="' + (h.image ? "hero-img" : "") + '" src="' + esc(img) + '" alt="">' +
          '<div class="pl-rule"></div><div class="pl-cap">' + esc(pick(C, "brand.tagline", "") || "ريلز · إعلانات · موشن") + '</div></div>';
      }
    }
    var c1 = $("heroCta1"), c2 = $("heroCta2");
    if (c1) c1.style.display = (C.work && (C.work.items || []).length) ? "" : "none";
    if (c1 && h.cta1) { c1.textContent = h.cta1.label; c1.href = h.cta1.href || "#work"; }
    if (c2 && h.cta2) { c2.textContent = h.cta2.label; c2.href = h.cta2.href || "about.html"; }
    var st = $("strip");
    if (st && Array.isArray(c.strip)) {
      st.innerHTML = c.strip.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("");
    }
    var waT = $("waTop"), waB = $("waBig");
    if (waT) waT.href = wa();
    if (waB) waB.href = wa();
  }

  var cats = [{ key: "reels", label: "ريلز وإعلانات وسوشيال" }, { key: "motion", label: "موشن جرافيك" }];

  function renderWork(c) {
    var w = c.work || {};
    setText("workTitle", w.title);
    setText("workSub", w.sub);
    works = Array.isArray(w.items) ? w.items.slice() : [];
    if (Array.isArray(w.categories) && w.categories.length) cats = w.categories;
    var f = $("filters");
    if (f) { f.style.display = "none"; f.innerHTML = ""; }
    var sr = $("showreelRow");
    if (sr) {
      if (w.showreel && w.showreel.file) {
        sr.innerHTML = '<a class="btn s" href="' + esc(w.showreel.file) + '" download="mahmoud-yousaf-showreel">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 12 5 5 5-5"/><path d="M5 21h14"/></svg>' +
          esc(w.showreel.label || "تحميل الشوريل") + "</a>";
      } else sr.innerHTML = "";
    }
    drawGrid();
  }

  function toggleWorkLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href$="#work"]'), function (a) {
      a.style.display = works.length ? "" : "none";
      var prev = a.previousElementSibling;
      if (prev && prev.classList.contains("fsep")) prev.style.display = works.length ? "" : "none";
    });
  }

  function cardEl(w) {
    var el = document.createElement("div");
    el.className = "card";
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.innerHTML =
      '<div class="thumb' + (w.poster ? "" : " ph") + '">' +
      (w.poster ? '<img loading="lazy" src="' + esc(w.poster) + '" alt="' + esc(w.title) + '">' : "") +
      '<div class="play"><i></i></div>' +
      (w.duration ? '<div class="dur">' + esc(w.duration) + "</div>" : "") +
      "</div>" +
      '<div class="meta"><b>' + esc(w.title) + "</b><small>" + esc(w.client || "") + "</small></div>";
    el.addEventListener("click", function () { openPlayer(w); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPlayer(w); }
    });
    return el;
  }

  var openCat = null;

  function sectionList(cat) {
    var known = cats.map(function (c) { return c.key; });
    var list = works.filter(function (w) { return (w.tag || "") === cat.key; });
    if (cat === cats[0]) list = list.concat(works.filter(function (w) { return known.indexOf(w.tag || "") < 0; }));
    return list;
  }

  function drawGrid() {
    var grid = $("grid");
    if (!grid) { toggleWorkLinks(); return; }
    var sec = grid.closest ? grid.closest("section") : null;
    if (sec) sec.style.display = works.length ? "" : "none";
    toggleWorkLinks();
    grid.innerHTML = "";
    if (!works.length) { setText("count", ""); return; }
    setText("count", works.length + " شغل");

    if (openCat) {
      var cat = cats.filter(function (c) { return c.key === openCat; })[0];
      if (!cat) { openCat = null; return drawGrid(); }
      var back = document.createElement("button");
      back.className = "wback";
      back.type = "button";
      back.innerHTML = "→ رجوع لكل الأقسام";
      back.addEventListener("click", function () { openCat = null; drawGrid(); });
      grid.appendChild(back);
      var h = document.createElement("h3");
      h.className = "wtitle";
      h.textContent = cat.label;
      grid.appendChild(h);
      var list = sectionList(cat);
      var g = document.createElement("div");
      g.className = "wgrid" + (list.length === 1 ? " one" : "");
      list.forEach(function (w) { g.appendChild(cardEl(w)); });
      if (!list.length) {
        var e = document.createElement("p");
        e.className = "mini";
        e.textContent = "مفيش شغل في القسم ده لسه.";
        g.appendChild(e);
      }
      grid.appendChild(g);
      return;
    }

    var tiles = document.createElement("div");
    tiles.className = "wtiles";
    cats.forEach(function (cat) {
      var list = sectionList(cat);
      var t = document.createElement("button");
      t.type = "button";
      t.className = "wtile" + (list.length ? "" : " soon");
      t.innerHTML = '<span class="wt-l">' + esc(cat.label) + '</span>' +
        '<span class="wt-c">' + (list.length ? list.length + " شغل" : "قريباً") + '</span>' +
        '<span class="wt-a">›</span>';
      if (list.length) {
        t.addEventListener("click", function () { openCat = cat.key; drawGrid(); window.scrollTo({ top: grid.getBoundingClientRect().top + window.pageYOffset - 80, behavior: "smooth" }); });
      } else {
        t.disabled = true;
      }
      tiles.appendChild(t);
    });
    grid.appendChild(tiles);
  }

  function renderServices(c) {
    var s = c.services || {};
    setText("svcTitle", s.title);
    var box = $("svc");
    if (box && Array.isArray(s.items)) {
      box.innerHTML = s.items.map(function (x, i) {
        return '<div data-n="' + ("0" + (i + 1)).slice(-2) + '"><b>' + esc(x.title) + "</b><small>" + esc(x.text) + "</small></div>";
      }).join("");
    }
  }

  function renderClients(c) {
    var cl = c.clients || {};
    setText("clTitle", cl.title);
    var box = $("clients");
    var sec = box && box.closest ? box.closest("section") : null;
    if (sec && !(cl.items || []).length) sec.style.display = "none";
    if (box) {
      box.innerHTML = (cl.items || []).map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("") +
        (cl.note ? '<span class="muted">' + esc(cl.note) + "</span>" : "");
    }
  }

  function renderAbout(c) {
    var a = c.about || {};
    if (!$("abTitle")) return;
    setText("abTitle", a.title);
    var p = $("abParas");
    if (p) p.innerHTML = (a.paras || []).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("");
    var f = $("abFacts");
    if (f) f.innerHTML = (a.facts || []).map(function (x) {
      return "<div><b>" + esc(x.k) + "</b><span>" + esc(x.v) + "</span></div>";
    }).join("");
  }

  function renderContact(c) {
    var ct = c.contact || {};
    setText("ctTitle", ct.title);
    setText("ctText", ct.text);
    setText("formNote", ct.formNote);
    var sel = $("f-type");
    if (sel && Array.isArray(ct.formTypes)) {
      sel.innerHTML = ct.formTypes.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
    }
    var waT = $("waTop"), waB = $("waBig");
    if (waT) waT.href = wa();
    if (waB) waB.href = wa();
  }

  /* ---------- player ---------- */
  function openPlayer(w) {
    var ov = $("ov"), pv = $("pv"), cap = $("cap");
    if (!ov || !pv) return;
    pv.src = w.src;
    if (w.poster) pv.poster = w.poster; else pv.removeAttribute("poster");
    if (cap) cap.textContent = w.title + (w.client ? " — " + w.client : "");
    ov.classList.add("on");
    document.body.style.overflow = "hidden";
    var p = pv.play(); if (p && p.catch) p.catch(function () {});
  }
  function closePlayer() {
    var ov = $("ov"), pv = $("pv");
    if (!ov || !pv) return;
    pv.pause(); pv.removeAttribute("src"); pv.load();
    ov.classList.remove("on"); document.body.style.overflow = "";
  }
  (function bindPlayer() {
    var ov = $("ov");
    if (!ov) return;
    ov.addEventListener("click", function (e) { if (e.target === ov) closePlayer(); });
    var c = $("ovClose"); if (c) c.addEventListener("click", closePlayer);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePlayer(); });
  })();

  /* ---------- contact form ---------- */
  var form = $("cform");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = ($("f-name").value || "").trim();
      var type = $("f-type").value;
      var budget = ($("f-budget").value || "").trim();
      var msg = ($("f-msg").value || "").trim();
      var t = "أهلاً " + (pick(C, "brand.name", "").split(" ")[0] || "") + "، أنا " + (name || "—") + ".\n" +
        "نوع الشغل: " + type + "\n" + (budget ? "الميزانية: " + budget + "\n" : "") + (msg ? "\n" + msg : "");
      window.open(wa(t), "_blank", "noopener");
    });
  }

  /* ---------- client video upload (unsigned, upload-only) ---------- */
  var CLD = { cloud: "lqownd03", preset: "client_videos", tag: "client-upload", max: 100 * 1048576 };

  function initUpload() {
    var btn = $("up-btn"), inp = $("up-file"), bar = $("up-bar"), wrap = $("up-bar-wrap"), msg = $("up-msg");
    if (!btn || !inp) return;
    var waBtn = $("up-wa");

    /* Upload failed for any reason: say it plainly and hand over the
       WhatsApp route right away, so the client is never stuck. */
    function failUpload(reason) {
      btn.disabled = false;
      wrap.classList.remove("on");
      bar.style.width = "0";
      msg.textContent = reason + " ابعت الفيديو لمحمود على واتساب من الزرار اللي تحت، ومش هتحتاج تعيد الرفع.";
      if (!waBtn) return;
      var name = ($("up-name").value || "").trim();
      var note = ($("up-note").value || "").trim();
      var body = "فيديو جديد من الموقع — الرفع من الصفحة ما كملش" +
        (name ? "\nالاسم: " + name : "") +
        (note ? "\nملاحظة: " + note : "") +
        "\nهبعت الفيديو هنا على واتساب.";
      waBtn.href = wa(body);
      waBtn.style.display = "inline-flex";
      waBtn.textContent = "ابعت الفيديو على واتساب";
      try { waBtn.scrollIntoView({ block: "center", inline: "nearest" }); } catch (e) {}
    }

    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      var lab = $("up-fname");
      if (lab) lab.textContent = f ? (f.name.length > 34 ? f.name.slice(0, 31) + "…" : f.name) + " · " + (f.size / 1048576).toFixed(1) + " ميجا" : "اختار فيديو من الموبايل";
    });
    btn.addEventListener("click", function () {
      var f = inp.files && inp.files[0];
      if (!f) { msg.textContent = "اختار الفيديو الأول."; return; }
      if (!/^video\//.test(f.type)) { msg.textContent = "الملف لازم يكون فيديو."; return; }
      if (f.size > CLD.max) {
        failUpload("الفيديو كبير أوي (" + (f.size / 1048576).toFixed(0) + " ميجا) والحد الأقصى 100 ميجا.");
        return;
      }
      var name = ($("up-name").value || "").trim();
      var note = ($("up-note").value || "").trim();
      var fd = new FormData();
      fd.append("file", f);
      fd.append("upload_preset", CLD.preset);
      fd.append("tags", CLD.tag);
      if (name || note) fd.append("context", "name=" + (name || "-") + "|note=" + (note || "-"));
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + CLD.cloud + "/video/upload");
      btn.disabled = true;
      wrap.classList.add("on");
      msg.textContent = "بيرفع…";
      xhr.upload.onprogress = function (e) {
        if (!e.lengthComputable) return;
        var p = Math.round(e.loaded / e.total * 100);
        bar.style.width = p + "%";
        msg.textContent = "بيرفع… " + p + "%";
      };
      xhr.onload = function () {
        btn.disabled = false;
        var ok = xhr.status >= 200 && xhr.status < 300;
        if (ok) {
          bar.style.width = "100%";
          msg.textContent = "وصل ✓ شكراً " + (name || "") + " — هشوف الفيديو وأرد عليك.";
          var link = "";
          try { var j = JSON.parse(xhr.responseText); link = j.secure_url || j.url || ""; } catch (e) {}
          if (waBtn && link) {
            var body = "فيديو جديد من الموقع" +
              (name ? "\nالاسم: " + name : "") +
              (note ? "\nملاحظة: " + note : "") +
              "\nالملف: " + link;
            waBtn.href = wa(body);
            waBtn.textContent = "ابعت التفاصيل لمحمود على واتساب";
            waBtn.style.display = "inline-flex";
          }
          inp.value = ""; $("up-note").value = "";
          var lab2 = $("up-fname"); if (lab2) lab2.textContent = "اختار فيديو من الموبايل";
          setTimeout(function () { wrap.classList.remove("on"); bar.style.width = "0"; }, 4000);
        } else {
          var why = "";
          try { var e2 = JSON.parse(xhr.responseText); why = (e2.error && e2.error.message) || ""; } catch (e) {}
          if (xhr.status === 420 || /limit|quota|credit/i.test(why)) {
            failUpload("الرفع ما كملش لأن مساحة الرفع خلصت حالياً.");
          } else {
            failUpload("الرفع ما كملش (" + xhr.status + ").");
          }
        }
      };
      xhr.onerror = function () {
        failUpload("الشبكة قطعت والرفع ما كملش.");
      };
      xhr.ontimeout = function () {
        failUpload("الرفع خد وقت أطول من اللازم.");
      };
      xhr.send(fd);
    });
  }

  /* ---------- motion ---------- */
  function initMotion() {
    var root = document.documentElement;
    if (!root.className || root.className.indexOf("js-motion") < 0) return;
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var items = document.querySelectorAll(".sec-head, .svc, .card, .field, .strip .wrap > *, .clients .box, .cta, .about-body > *, .facts span");
    if (calm || !("IntersectionObserver" in window)) return;   /* leave everything visible */
    var groups = {};
    Array.prototype.forEach.call(items, function (el, i) {
      var key = el.parentNode ? (el.parentNode.id || el.parentNode.className || i) : i;
      groups[key] = (groups[key] || 0) + 1;
      var delay = Math.min((groups[key] - 1) * 70, 350);
      el.classList.add("m-in");
      if (delay) el.style.transitionDelay = delay + "ms";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("m-on"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll(".m-in"), function (el) { io.observe(el); });

    /* gentle depth on the hero plate while scrolling */
    var media = $("heroMedia");
    if (media) {
      var raf = 0;
      var move = function () {
        raf = 0;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (y > 900) return;
        media.style.transform = "translate3d(0," + (y * 0.05).toFixed(2) + "px,0)";
      };
      window.addEventListener("scroll", function () {
        if (!raf) raf = window.requestAnimationFrame ? requestAnimationFrame(move) : (move(), 0);
      }, { passive: true });
    }
  }

  /* ---------- boot ---------- */
  function renderAll() {
    renderBrand(C); renderHero(C); renderWork(C); renderServices(C);
    renderClients(C); renderAbout(C); renderContact(C);
    var y = $("yr"); if (y) y.textContent = new Date().getFullYear();
  }
  renderAll();
  initMotion();
  initUpload();
  fetch("content.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("x"); return r.json(); })
    .then(function (data) { if (data && typeof data === "object") { C = data; renderAll(); initMotion(); } })
    .catch(function () {});
})();
