"use strict";
(function () {
  /* ---------- language ---------- */
  var LANG_KEY = "portfolio_lang";
  var LANG = "en";
  try { LANG = localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; } catch (e) {}
  function isEn() { return LANG !== "ar"; }
  function tv(o, k) {
    if (!o) return "";
    var v = isEn() ? o[k + "En"] : o[k];
    if (v == null || v === "") v = o[k];
    return v == null ? "" : v;
  }
  function tvArr(o, k) {
    var a = isEn() ? o[k + "En"] : o[k];
    if (!Array.isArray(a) || !a.length) a = o[k];
    return Array.isArray(a) ? a : [];
  }
  var T = {
    ar: {
      navWork: "الشغل", navAbout: "عني", navContact: "تواصل", navWa: "كلّمني واتساب", navPrivacy: "الخصوصية", navTg: "تلجرام",
      plate: "ريلز · إعلانات · موشن", soon: "قريباً", back: "→ رجوع لكل الأقسام",
      pieces: function (n) {
        if (n === 1) return "شغل واحد";
        if (n === 2) return "قطعتين";
        var d = String(n).replace(/[0-9]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[+c]; });
        return n <= 10 ? d + " قطع" : d + " قطعة";
      }, empty: "مفيش شغل في القسم ده لسه.",
      home: "الرئيسية", close: "إغلاق",
      ctHint: "لينك الواتساب بيفتح برسالة جاهزة — تقدر تعدّلها قبل ما تبعتها.",
      fName: "اسمك", fNamePh: "اكتب اسمك", fType: "نوع الشغل", fBudget: "الميزانية (اختياري)",
      fBudgetPh: "مثلاً ٣٠٠٠ جنيه", fMsg: "تفاصيل المشروع", fMsgPh: "نوع المحتوى، المدة، عدد الفيديوهات، وموعد التسليم",
      fSend: "ابعت على واتساب",
      upTitle: "عندك فيديو جاهز؟ ابعته هنا",
      upOptional: "لو الفيديو جاهز ارفعه هنا — اختياري، وبيروح لمحمود على طول.",
      upMini: "اختار الفيديو من موبايلك، وبيروح لك على طول — من غير تسجيل ولا إيميل.",
      upName: "اسمك", upFile: "الفيديو", upPick: "اختار فيديو من الموبايل", upNote: "ملاحظة (اختياري)",
      matHead: "ملفات المشروع", matSub: "ارفع اللي عندك — كل حاجة في مكانها، وكله اختياري غير الفيديو.",
      matVideo: "الفيديو", matLogo: "اللوجو", matBrand: "هوية البراند", matSrt: "ملف ترجمة SRT",
      matStyle: "ستايل المونتاج", matStyleClip: "كليب مرجعي (اختياري)", matPick: "اختار ملف", matNone: "مفيش ملف",
      matStylePh: "اكتب الستايل أو حط لينك مرجع",
      matLink: "لينك الملفات على درايف (اختياري)", matLinkPh: "https://drive.google.com/…",
      matLinkBad: "ده مش شكله لينك — هيتحط في الرسالة زي ما هو.",
      matLinkLab: "الملفات",
      matTotal: function (mb) { return "إجمالي اللي هيرفع: " + mb + " ميجا."; },
      matBig: function (n, mb, max) { return "\"" + n + "\" كبير (" + mb + " ميجا) والحد " + max + " ميجا — هيتشال والباقي يروح عادي."; },
      upNotePh: "نوع الشغل، المدة، أي تفاصيل", upBtn: "ارفع الفيديو",
      upWa: "ابعت الفيديو لمحمود على واتساب", upWaDetails: "ابعت التفاصيل لمحمود على واتساب",
      upStart: "بيرفع…", upPct: function (p) { return "بيرفع… " + p + "%"; },
      upNoFile: "اختار الفيديو الأول.", upNotVideo: "الملف لازم يكون فيديو.",
      upDone: function (n) { return "وصل ✓ شكراً " + (n || "") + " — هشوف الفيديو وأرد عليك."; },
      upFailTail: " ابعت الفيديو لمحمود على واتساب من الزرار اللي تحت، ومش هتحتاج تعيد الرفع.",
      upQuota: "الرفع ما كملش لأن مساحة الرفع خلصت حالياً.",
      upNet: "الشبكة قطعت والرفع ما كملش.",
      upTimeout: "الرفع خد وقت أطول من اللازم.",
      upStatus: function (s) { return "الرفع ما كملش (" + s + ")."; },
      upTooBig: function (mb, max) { return "الفيديو كبير أوي (" + mb + " ميجا) والحد الأقصى " + max + " ميجا."; },
      sizeLab: function (mb) { return mb + " ميجا"; },
      aboutKicker: "عني", ctaWork: "شوف الشغل", ctaTalk: "اتكلم معايا",
      before: "قبل", after: "بعد", cmpAria: "اسحب للمقارنة بين قبل وبعد",
      bfType: "نوع الفيديو", bfLength: "المدة", bfPlatform: "المنصة", bfDeadline: "الموعد النهائي",
      bfDatePh: "يوم/شهر/سنة", bfDateBad: "الموعد لازم يكون بالشكل يوم/شهر/سنة، مثلاً 30/12/2026.",
      bfDelivery: "متى تحتاج التسليم؟", bfDeliveryCustom: "أو اكتب بنفسك",
      bfSend: "ابعت البريف", bfFallback: "افتح واتساب وابعت البريف",
      revAsk: "اطلب تعديل على الفيديو",
      bfNote: "ملحوظة: أنا مبستخدمش موسيقى.",
      bfNeedName: "اكتب اسمك الأول، واختار نوع الفيديو.", bfNeedNameOnly: "اكتب اسمك الأول.", bfNeedType: "اختار نوع الفيديو.", bfSumEmpty: "لسه مفيش اختيارات — اختار نوع الفيديو والمنصة.",
      bfLengthPh: "مثلاً 0:30", bfBudgetPh: ""
    },
    en: {
      navWork: "Work", navAbout: "About", navContact: "Contact", navWa: "WhatsApp me", navPrivacy: "Privacy", navTg: "Telegram",
      plate: "Reels · Ads · Motion", soon: "Soon", back: "← Back to all sections",
      pieces: function (n) { return n + (n === 1 ? " piece" : " pieces"); }, empty: "No work in this section yet.",
      home: "Home", close: "Close",
      ctHint: "The WhatsApp link opens with a ready message — you can edit it before sending.",
      fName: "Your name", fNamePh: "Type your name", fType: "Type of work", fBudget: "Budget (optional)",
      fBudgetPh: "e.g. 3000 EGP", fMsg: "Project details", fMsgPh: "Content type, length, number of videos, delivery date",
      fSend: "Send on WhatsApp",
      upTitle: "Got a finished video? Send it here",
      upOptional: "If the video is ready, attach it here — optional, it goes straight to Mahmoud.",
      upMini: "Pick the video from your phone and it comes straight to me — no sign-up, no email.",
      upName: "Your name", upFile: "Video", upPick: "Choose a video from your phone", upNote: "Note (optional)",
      matHead: "Project files", matSub: "Send what you have — each in its own slot, all optional except the video.",
      matVideo: "The video", matLogo: "The logo", matBrand: "Brand identity", matSrt: "Subtitle file (SRT)",
      matStyle: "Editing style", matStyleClip: "Reference clip (optional)", matPick: "Choose a file", matNone: "No file",
      matStylePh: "Describe the look, or paste a reference link",
      matLink: "File link on Drive (optional)", matLinkPh: "https://drive.google.com/…",
      matLinkBad: "That doesn't look like a link — it will still go in the message as typed.",
      matLinkLab: "Files",
      matTotal: function (mb) { return "Total to upload: " + mb + " MB."; },
      matBig: function (n, mb, max) { return "\"" + n + "\" is too big (" + mb + " MB, limit " + max + " MB) — it is left out and the rest still goes."; },
      upNotePh: "Type of work, length, any details", upBtn: "Upload the video",
      upWa: "Send the video to Mahmoud on WhatsApp", upWaDetails: "Send the details to Mahmoud on WhatsApp",
      upStart: "Uploading…", upPct: function (p) { return "Uploading… " + p + "%"; },
      upNoFile: "Choose the video first.", upNotVideo: "The file has to be a video.",
      upDone: function (n) { return "Got it ✓ thanks " + (n || "") + " — I'll watch it and get back to you."; },
      upFailTail: " Send the video to Mahmoud on WhatsApp with the button below — you don't need to upload it again.",
      upQuota: "The upload didn't go through because the upload space is full right now.",
      upNet: "The connection dropped and the upload didn't finish.",
      upTimeout: "The upload took too long.",
      upStatus: function (s) { return "The upload didn't go through (" + s + ")."; },
      upTooBig: function (mb, max) { return "The video is too big (" + mb + " MB) — the limit is " + max + " MB."; },
      sizeLab: function (mb) { return mb + " MB"; },
      aboutKicker: "About", ctaWork: "See the work", ctaTalk: "Talk to me",
      before: "Before", after: "After", cmpAria: "Drag to compare before and after",
      bfType: "Type of video", bfLength: "Length", bfPlatform: "Platform", bfDeadline: "Deadline",
      bfDatePh: "dd/mm/yyyy", bfDateBad: "Use dd/mm/yyyy, for example 30/12/2026.",
      bfDelivery: "When do you need it?", bfDeliveryCustom: "or type your own",
      bfSend: "Send the brief", bfFallback: "Open WhatsApp and send the brief",
      revAsk: "Ask for a change",
      bfNote: "Note: I don't use music.",
      bfNeedName: "Add your name first, and pick a video type.", bfNeedNameOnly: "Add your name first.", bfNeedType: "Pick a video type.", bfSumEmpty: "Nothing picked yet — choose a video type and a platform.",
      bfLengthPh: "e.g. 0:30", bfBudgetPh: ""
    }
  };
  function t(k) { var v = T[LANG] ? T[LANG][k] : null; return v == null ? (T.en[k] || "") : v; }

  function applyStatic() {
    var html = document.documentElement;
    html.setAttribute("lang", LANG);
    html.setAttribute("dir", isEn() ? "ltr" : "rtl");
    var els = document.querySelectorAll("[data-i18n]");
    Array.prototype.forEach.call(els, function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });
    var phs = document.querySelectorAll("[data-i18n-ph]");
    Array.prototype.forEach.call(phs, function (el) {
      var v = t(el.getAttribute("data-i18n-ph"));
      if (typeof v === "string") el.setAttribute("placeholder", v);
    });
    var lb = $("langBtn");
    if (lb) { lb.textContent = isEn() ? "عربي" : "English"; lb.setAttribute("aria-label", isEn() ? "التبديل للعربية" : "Switch to English"); }
    var waT = $("waTop"); if (waT) waT.textContent = t("navWa");
    var waB = $("waBig"); if (waB) waB.textContent = t("navWa");
  }

  function setLang(l) {
    LANG = l === "ar" ? "ar" : "en";
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
    applyStatic();
    renderAll();
    try { document.dispatchEvent(new Event("langchange")); } catch (e) {}
  }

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
  function setText(id, v) {
    var e = $(id);
    if (!e) return;
    var txt = v == null ? "" : String(v);
    e.textContent = txt;
    e.style.display = txt === "" ? "none" : "";   /* an emptied field leaves no blank on the page */
  }

  var C = DEFAULT;
  var works = [];
  var current = "all";

  /* ---------- render ---------- */
  function renderBrand(c) {
    var logo = pick(c, "brand.logo", "assets/logo-mark.png");
    ["brandLogo"].forEach(function (id) { var e = $(id); if (e) e.src = logo; });
    var nm = tv(c.brand, "name"), tg = tv(c.brand, "tagline");
    setText("brandName", nm);
    setText("footName", nm);
    setText("footTag", tg);
    var fav = document.querySelector('link[rel="icon"]');
    if (fav && logo) { fav.href = logo; }
    /* the home page carries his name in both scripts, so a search for either
       one lands here; the other pages keep the title written in their head */
    if (nm && document.getElementById("heroTitle")) {
      document.title = isEn()
        ? nm + " — " + tg + " | محمود يوسف مونتير فيديو"
        : nm + " — " + tg + " | Mahmoud Yousaf";
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute("content", isEn()
        ? "Mahmoud Yousaf (محمود يوسف), video editor for brands and companies: reels, social ads, motion graphics and long-form edits, ready to publish."
        : "محمود يوسف (Mahmoud Yousaf)، مونتير فيديو للبراندات والشركات: ريلز وإعلانات وموشن جرافيك ومونتاج طويل، جاهز للنشر.");
    }
  }

  function wa(text) {
    var dflt = tv(C.contact, "waMessage");
    return "https://wa.me/" + (pick(C, "contact.whatsapp", "") || "") + "?text=" + encodeURIComponent(text || dflt);
  }

  /* a weak connection gets a lighter file instead of a stall */
  function netQuality() {
    var c = navigator.connection || {};
    if (c.saveData) return "w_540,q_auto:good,br_400k,f_auto";
    var t = c.effectiveType || "";
    if (t === "slow-2g" || t === "2g") return "w_480,q_auto:low,br_300k,f_auto";
    if (t === "3g") return "w_640,q_auto:good,br_450k,f_auto";
    return "w_720,q_auto:good,br_600k,f_auto";
  }
  function heroSrc(u) {
    if (!u || u.indexOf("res.cloudinary.com") < 0 || u.indexOf("/video/upload/") < 0) return u;
    if (/\/video\/upload\/[a-z]{1,3}_[^/]*\//i.test(u)) return u;      /* already transformed */
    return u.replace("/video/upload/", "/video/upload/" + netQuality() + "/");
  }

  function renderHero(c) {
    var h = c.hero || {};
    setText("heroKicker", tv(h, "kicker"));
    /* the wordmark above the headline: his name in Latin, the same as the header */
    var wmEl = $("heroWordmark");
    if (wmEl) {
      var wm = String(h.wordmark || "").trim() || pick(c, "brand.nameEn", "") || pick(c, "brand.name", "");
      var wmSpan = wmEl.querySelector("span");
      if (wmSpan) wmSpan.textContent = wm;
      wmEl.style.display = wm ? "" : "none";
    }
    var titleEl = $("heroTitle");
    var ht = tv(h, "title");
    if (titleEl && ht) titleEl.innerHTML = esc(ht).replace(/\n/g, "<br>");
    setText("heroText", tv(h, "text"));
    var box = $("heroMedia");
    if (box) {
      /* a lost hero.video must never turn the before/after into a static image:
         fall back to the first piece of work that has a source */
      var hv = h.video, hp = h.poster;
      if (!hv) {
        var items = pick(c, "work.items", []) || [];
        for (var wi = 0; wi < items.length; wi++) {
          if (items[wi] && items[wi].src) { hv = items[wi].src; hp = items[wi].poster || ""; break; }
        }
      }
      if (hv) {
        /* one phone-sized file, and both layers ask for the same URL so the
           browser fetches it once instead of twice */
        hv = heroSrc(hv);
        var pst = hp ? ' poster="' + esc(hp) + '"' : "";
        /* the "before" side takes its own media source when hero.before is set;
           otherwise the same clip is shown with the ungraded look */
        var bSrc = h.before ? heroSrc(h.before) : hv;
        var bPst = h.before ? (h.beforePoster ? ' poster="' + esc(h.beforePoster) + '"' : "") : pst;
        var bFlat = h.before ? "" : " cmp-flat";
        /* no separate raw file? the before half is the same frame painted on a
           canvas, so the phone downloads the clip once instead of twice */
        var beforeLayer = h.before
          ? '<video class="cmp-v' + bFlat + '" id="cmpBefore" src="' + esc(bSrc) + '"' + bPst +
              ' muted loop playsinline preload="auto" disablepictureinpicture></video>'
          : '<canvas class="cmp-v' + bFlat + '" id="cmpBefore"></canvas>';
        box.innerHTML =
          '<div class="cmp" id="cmp">' +
            '<video class="cmp-v" id="cmpAfter" src="' + esc(hv) + '"' + pst + ' crossorigin="anonymous"' +
              ' autoplay muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture></video>' +
            '<div class="cmp-cut" id="cmpCut">' +
              beforeLayer +
            '</div>' +
            '<span class="cmp-tag cmp-tag-l">' + esc(t("before")) + '</span>' +
            '<span class="cmp-tag cmp-tag-r">' + esc(t("after")) + '</span>' +
            '<div class="cmp-line" id="cmpLine"><button class="cmp-knob" id="cmpKnob" type="button" ' +
              'role="slider" aria-label="' + esc(t("cmpAria")) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' +
              '<i></i></button></div>' +
          '</div>';
      } else {
        var img = h.image || pick(C, "brand.logo", "assets/logo-mark.png");
        box.innerHTML = '<div class="plate"><img class="' + (h.image ? "hero-img" : "") + '" src="' + esc(img) + '" alt="">' +
          '<div class="pl-rule"></div><div class="pl-cap">' + esc(tv(c.brand, "tagline") || t("plate")) + '</div></div>';
      }
    }
    var c1 = $("heroCta1"), c2 = $("heroCta2");
    if (c1) c1.style.display = (C.work && (C.work.items || []).length) ? "" : "none";
    if (c1 && h.cta1) { c1.textContent = tv(h.cta1, "label"); c1.href = h.cta1.href || "#work"; }
    if (c2 && h.cta2) { c2.textContent = tv(h.cta2, "label"); c2.href = h.cta2.href || "about.html"; }
    var waT = $("waTop"), waB = $("waBig");
    if (waT) waT.href = wa();
    if (waB) waB.href = wa();
    initCompare();
  }

  /* ---------- hero before/after ---------- */
  var cmpBoundEl = null;
  function initCompare() {
    var box = $("cmp");
    if (!box) { cmpBoundEl = null; return; }
    var after = $("cmpAfter"), before = $("cmpBefore"), cut = $("cmpCut"), line = $("cmpLine"), knob = $("cmpKnob");
    if (!after || !before || !cut || !knob) return;

    var pct = 50;

    /* one clip, two halves: play the video and mirror each frame onto the canvas */
    if (before.tagName === "CANVAS") {
      paintBefore(after, before);
      var pl = after.play(); if (pl && pl.catch) pl.catch(function () {});
    }

    function paint(p) {
      pct = Math.max(0, Math.min(100, p));
      var ltr = !document.documentElement || document.documentElement.getAttribute("dir") !== "rtl";
      cut.style.clipPath = ltr
        ? "inset(0 " + (100 - pct) + "% 0 0)"
        : "inset(0 0 0 " + (100 - pct) + "%)";
      line.style.left = (ltr ? pct : 100 - pct) + "%";
      knob.setAttribute("aria-valuenow", Math.round(pct));
    }
    function fromEvent(e) {
      var r = box.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      var f = Math.max(0, Math.min(1, x / r.width));
      var ltr = !document.documentElement || document.documentElement.getAttribute("dir") !== "rtl";
      paint((ltr ? f : 1 - f) * 100);
    }

    if (cmpBoundEl !== box) {
      cmpBoundEl = box;
      var dragging = false;
      function down(e) { dragging = true; fromEvent(e); if (e.cancelable) e.preventDefault(); }
      function move(e) { if (dragging) fromEvent(e); }
      function up() { dragging = false; }
      box.addEventListener("pointerdown", down);
      box.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      box.addEventListener("touchstart", down, { passive: false });
      box.addEventListener("touchmove", move, { passive: true });
      window.addEventListener("touchend", up);
      box.addEventListener("mousedown", down);
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
      knob.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          var d = e.key === "ArrowRight" ? 5 : -5;
          var ltr = !document.documentElement || document.documentElement.getAttribute("dir") !== "rtl";
          paint(pct + (ltr ? d : -d));
        }
      });
    }

    paint(pct);

    var isVid = function (el) { return !!el && el.tagName === "VIDEO"; };

    /* the reel has to run by itself: muted, inline, looping. A paused frame reads
       as a broken player, so keep asking until the browser lets it play, and ask
       again on the first touch, scroll or key press when autoplay was blocked. */
    var startReel = function () {
      if (!isVid(after) || !after.isConnected) return;
      after.muted = true;
      after.defaultMuted = true;
      try { after.playsInline = true; after.setAttribute("playsinline", ""); } catch (e) {}
      if (after.paused) {
        var pr = after.play();
        if (pr && pr.catch) pr.catch(function () {});
      }
      if (isVid(before) && before.paused) {
        before.muted = true;
        try { before.playsInline = true; } catch (e) {}
        var pb = before.play();
        if (pb && pb.catch) pb.catch(function () {});
      }
    };

    after.addEventListener("playing", function () {
      box.classList.add("is-live");
      /* the poster stays on purpose: the browser hides it by itself once a real
         frame is decoded, and on a slow phone it covers that gap with the still
         frame instead of a black box */
      if (isVid(before) && before.paused) startReel();
    });
    after.addEventListener("loadeddata", startReel);
    after.addEventListener("canplay", startReel);
    after.addEventListener("canplaythrough", startReel);
    after.addEventListener("loadedmetadata", startReel);
    after.addEventListener("pause", function () { setTimeout(startReel, 140); });
    ["touchstart", "pointerdown", "scroll", "keydown", "click"].forEach(function (ev) {
      window.addEventListener(ev, startReel, { passive: true });
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) startReel(); });
    [0, 150, 400, 900, 1600, 2600, 4200, 7000].forEach(function (ms) { setTimeout(startReel, ms); });
    startReel();

    if (!isVid(before)) return;          /* the canvas half follows the video; nothing else to play */
    /* both halves show the same moment: the second video is slaved to the first */
    after.addEventListener("timeupdate", function () {
      if (Math.abs(before.currentTime - after.currentTime) > 0.18) {
        try { before.currentTime = after.currentTime; } catch (e) {}
      }
    });
    after.addEventListener("seeked", function () {
      try { before.currentTime = after.currentTime; } catch (e) {}
    });
    before.addEventListener("play", function () { if (after.paused) startReel(); });
  }

  var cats = [{ key: "reels", label: "ريلز وإعلانات وسوشيال" }, { key: "motion", label: "موشن جرافيك" }];

  function renderWork(c) {
    var w = c.work || {};
    setText("workTitle", tv(w, "title"));
    setText("workSub", tv(w, "sub"));
    works = Array.isArray(w.items) ? w.items.slice() : [];
    if (Array.isArray(w.categories) && w.categories.length) cats = w.categories;
    var f = $("filters");
    if (f) { f.style.display = "none"; f.innerHTML = ""; }
    var sr = $("showreelRow");
    if (sr) {
      if (w.showreel && w.showreel.file) {
        sr.innerHTML = '<a class="btn s" href="' + esc(w.showreel.file) + '" download="mahmoud-yousaf-showreel">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 12 5 5 5-5"/><path d="M5 21h14"/></svg>' +
          esc(tv(w.showreel, "label")) + "</a>";
      } else sr.innerHTML = "";
    }
    drawGrid();
  }

  function paintBefore(v, cv) {
    if (!v || !cv || !cv.getContext) return;
    var w = 540, h = 960;
    if (v.videoWidth && v.videoHeight) h = Math.round(w * v.videoHeight / v.videoWidth);
    cv.width = w; cv.height = h;
    var ctx = cv.getContext("2d");
    ctx.filter = "saturate(.62) contrast(.9) brightness(1.055) hue-rotate(-8deg)";
    function frame() {
      if (!cv.isConnected) return;
      if (v.readyState >= 2 && !v.paused) {
        try { ctx.drawImage(v, 0, 0, w, h); } catch (e) {}
        if (window.requestAnimationFrame) requestAnimationFrame(frame); else setTimeout(frame, 40);
      } else {
        setTimeout(frame, 220);
      }
    }
    frame();
  }

  function toggleWorkLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href$="#work"]'), function (a) {
      a.style.display = works.length ? "" : "none";
      var prev = a.previousElementSibling;
      if (prev && prev.classList.contains("fsep")) prev.style.display = works.length ? "" : "none";
    });
  }

  /* ---------- one shareable link per piece ---------- */
  /* The dashboard writes a static page for every work item at w/<id>/ — that
     page is what carries the link preview (og:title / og:image), because
     WhatsApp and Facebook read the tags without running any script. */
  function shareUrl(w) {
    if (!w || !w.id) return "";
    var base = location.origin + location.pathname.replace(/[^\/]*$/, "");
    return base + "w/" + encodeURIComponent(String(w.id)) + "/";
  }
  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("on"); });
    setTimeout(function () {
      el.classList.remove("on");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
    }, 2200);
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea");
      ta.value = txt; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) res(); else rej(new Error("copy"));
    });
  }
  function shareItem(w) {
    var url = shareUrl(w);
    if (!url) return;
    var title = tv(w, "title");
    var done = function () { toast(isEn() ? "Link copied" : "اتنسخ اللينك"); };
    var fail = function () { toast(isEn() ? "Couldn't copy — long-press the address bar" : "مش عارف ينسخ — دوس مطوّل على لينك الصفحة"); };
    if (navigator.share) {
      navigator.share({ title: title, text: title, url: url }).catch(function (err) {
        if (err && err.name === "AbortError") return;   /* he closed the sheet on purpose */
        copyText(url).then(done, fail);
      });
      return;
    }
    copyText(url).then(done, fail);
  }

  function cardEl(w, list) {
    var el = document.createElement("div");
    el.className = "card";
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.innerHTML =
      '<div class="thumb' + (w.poster ? "" : " ph") + '">' +
      (w.poster ? '<img loading="lazy" src="' + esc(w.poster) + '" alt="' + esc(tv(w, "title")) + '">' : "") +
      '<div class="play"><i></i></div>' +
      (w.duration ? '<div class="dur">' + esc(w.duration) + "</div>" : "") +
      "</div>" +
      '<div class="meta"><b>' + esc(tv(w, "title")) + "</b><small>" + esc(tv(w, "client")) + "</small></div>";
    el.addEventListener("click", function () { openPlayer(w, works); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPlayer(w, works); }
    });
    if (shareUrl(w)) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.className = "cardshare";
      sb.setAttribute("aria-label", isEn() ? "Share this piece" : "شارك الشغل ده");
      sb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/></svg>';
      sb.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); shareItem(w); });
      sb.addEventListener("keydown", function (e) { e.stopPropagation(); });
      el.querySelector(".thumb").appendChild(sb);
    }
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
    setText("count", t("pieces")(works.length));

    if (openCat) {
      var cat = cats.filter(function (c) { return c.key === openCat; })[0];
      if (!cat) { openCat = null; return drawGrid(); }
      var back = document.createElement("button");
      back.className = "wback";
      back.type = "button";
      back.innerHTML = esc(t("back"));
      back.addEventListener("click", function () { openCat = null; drawGrid(); });
      grid.appendChild(back);
      var h = document.createElement("h3");
      h.className = "wtitle";
      h.textContent = tv(cat, "label");
      grid.appendChild(h);
      var list = sectionList(cat);
      var g = document.createElement("div");
      g.className = "wgrid" + (list.length === 1 ? " one" : "");
      list.forEach(function (w, wi) {
        var card = cardEl(w, list);
        if (wi === 0) card.classList.add("feat");   /* one piece leads the section */
        g.appendChild(card);
      });
      if (!list.length) {
        var e = document.createElement("p");
        e.className = "mini";
        e.textContent = t("empty");
        g.appendChild(e);
      }
      grid.appendChild(g);
      return;
    }

    var tiles = document.createElement("div");
    tiles.className = "wtiles";
    cats.forEach(function (cat) {
      var list = sectionList(cat);
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "wtile" + (list.length ? "" : " soon");
      tile.innerHTML = '<span class="wt-l">' + esc(tv(cat, "label")) + '</span>' +
        '<span class="wt-c">' + (list.length ? esc(t("pieces")(list.length)) : esc(t("soon"))) + '</span>' +
        '<span class="wt-a">›</span>';
      if (list.length) {
        tile.addEventListener("click", function () { openCat = cat.key; drawGrid(); window.scrollTo({ top: grid.getBoundingClientRect().top + window.pageYOffset - 80, behavior: "smooth" }); });
      } else {
        tile.disabled = true;
      }
      tiles.appendChild(tile);
    });
    grid.appendChild(tiles);
  }

  function renderServices(c) {
    var s = c.services || {};
    setText("svcTitle", tv(s, "title"));
    var box = $("svc");
    if (box && Array.isArray(s.items)) {
      box.innerHTML = s.items.map(function (x, i) {
        return '<div data-n="' + ("0" + (i + 1)).slice(-2) + '"><b>' + esc(tv(x, "title")) + "</b><small>" + esc(tv(x, "text")) + "</small></div>";
      }).join("");
    }
  }

  function renderClients(c) {
    var cl = c.clients || {};
    setText("clTitle", tv(cl, "title"));
    var box = $("clients");
    var sec = box && box.closest ? box.closest("section") : null;
    if (sec && !(cl.items || []).length) sec.style.display = "none";
    if (box) {
      box.innerHTML = (cl.items || []).map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("") +
        (tv(cl, "note") ? '<span class="muted">' + esc(tv(cl, "note")) + "</span>" : "");
    }
  }

  function renderAbout(c) {
    var a = c.about || {};
    if (!$("abTitle")) return;
    setText("abTitle", tv(a, "title"));
    var p = $("abParas");
    if (p) p.innerHTML = tvArr(a, "paras").map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("");
    var ph = $("abPhoto"), pw = $("abPhotoWrap"), psrc = String(a.photo || "");
    if (ph && pw) {
      if (psrc) { ph.src = psrc; pw.hidden = false; } else { pw.hidden = true; }
    }
    var f = $("abFacts");
    if (f) f.innerHTML = (a.facts || []).map(function (x) {
      return "<div><b>" + esc(tv(x, "k")) + "</b><span>" + esc(tv(x, "v")) + "</span></div>";
    }).join("");
  }

  function renderContact(c) {
    var ct = c.contact || {};
    setText("ctTitle", tv(ct, "title"));
    setText("ctText", tv(ct, "text"));
    setText("formNote", tv(ct, "formNote"));
    /* once the email route is live the note has to say the brief reaches him
       by email too, otherwise it promises nothing leaves the page */
    var fnEl = $("formNote");
    if (fnEl && briefEndpoint()) {
      var bfx = (c && c.brief) || {};
      fnEl.textContent = tv(bfx, "emailNote") || fnEl.textContent;
    }
    var sel = $("f-type");
    var ftypes = tvArr(ct, "formTypes");
    if (sel && ftypes.length) {
      sel.innerHTML = ftypes.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("");
    }
    var waT = $("waTop"), waB = $("waBig");
    if (waT) waT.href = wa();
    if (waB) waB.href = wa();
  }

  /* ---------- player ---------- */
  /* ---------- floating WhatsApp button ---------- */
  /* stays on screen while he scrolls, and steps out of the way of the brief
     form so it can never sit on top of a field or the send button */
  var waFloatDone = false;
  function initWaFloat() {
    var b = $("waFloat");
    if (!b || waFloatDone) return;
    waFloatDone = true;
    var c = (C && C.contact) || {};
    var num = String(c.whatsapp || "201157364892").replace(/[^0-9]/g, "");
    var msg = tv(c, "waMessage");
    b.href = "https://wa.me/" + num + (msg ? "?text=" + encodeURIComponent(msg) : "");
    /* the button stays put the whole way down, including over the brief form:
       the form's fields are given a gutter on its side in the stylesheet so it
       never sits on an input or the send button (it used to hide itself here) */
  }

  var playList = [], playIdx = 0;

  /* saves the piece to the phone: fl_attachment is refused on this account,
     so the file is fetched and handed to the browser as a blob */
  function downloadVideo(w) {
    var url = heroSrc(w.src);
    var base = String(tv(w, "title") || "video").replace(/[\\/:*?"<>|]+/g, " ").trim() || "video";
    var btn = $("ovDl"), old = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = isEn() ? "Saving…" : "بيحمّل…"; }
    fetch(url, { mode: "cors" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = base + ".mp4";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 5000);
        if (btn) { btn.textContent = isEn() ? "Saved ✓" : "اتحمّل ✓"; setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 2500); }
      })
      .catch(function () {
        if (btn) { btn.textContent = old; btn.disabled = false; }
        toast(isEn() ? "Couldn't save it — try again" : "مش عارف يحمّله — جرب تاني");
      });
  }

  function openPlayer(w, list) {
    var wf = $("waFloat"); if (wf) wf.classList.add("off");
    var tf = $("tgFloat"); if (tf) tf.classList.add("off");
    var ov = $("ov"), pv = $("pv"), cap = $("cap");
    if (!ov || !pv) return;
    if (Array.isArray(list) && list.length) { playList = list; playIdx = Math.max(0, list.indexOf(w)); }
    var dl = $("ovDl"), nx = $("ovNext");
    if (dl) { dl.textContent = isEn() ? "Download" : "تحميل الفيديو"; dl.disabled = false; dl.onclick = function () { downloadVideo(w); }; }
    if (nx) {
      nx.style.display = playList.length > 1 ? "" : "none";
      nx.textContent = isEn() ? "Next video ›" : "الفيديو اللي بعده ›";
      nx.onclick = function () { var n = playList[(playIdx + 1) % playList.length]; if (n) openPlayer(n); };
    }
    pv.src = heroSrc(w.src);
    if (w.poster) pv.poster = w.poster; else pv.removeAttribute("poster");
    /* a weak connection must not leave a black box: say so and offer WhatsApp */
    var err = $("ovErr");
    if (err) {
      err.style.display = "none";
      var num = String(((C || {}).contact || {}).whatsapp || "201157364892").replace(/[^0-9]/g, "");
      var ea = err.querySelector("a");
      if (ea) {
        ea.href = "https://wa.me/" + num;
        ea.textContent = isEn() ? "Message me on WhatsApp" : "كلّمني على واتساب";
      }
      var ep = err.querySelector("p");
      if (ep) ep.textContent = isEn()
        ? "The video didn't load — the connection may be weak. Message me and I'll send it."
        : "الفيديو مش بيتحمّل — يمكن الشبكة ضعيفة. كلّمني وأنا أبعتهولك.";
    }
    pv.onerror = function () { if (err) err.style.display = "flex"; };
    var wt = tv(w, "title"), wc = tv(w, "client");
    if (cap) cap.textContent = wt + (wc ? " — " + wc : "");
    var rv = $("ovRev");
    if (rv) {
      var num2 = String(((C || {}).contact || {}).whatsapp || "201157364892").replace(/[^0-9]/g, "");
      rv.textContent = t("revAsk");
      rv.href = "https://wa.me/" + num2 + "?text=" + encodeURIComponent(isEn()
        ? "I'd like a change on «" + (wt || "this video") + "»."
        : "عايز تعديل على «" + (wt || "الفيديو ده") + "».");
    }
    ov.classList.add("on");
    document.body.style.overflow = "hidden";
    pv.muted = true;                       /* a muted video is allowed to autoplay */
    var p = pv.play(); if (p && p.catch) p.catch(function () {});
  }
  function closePlayer() {
    var wf2 = $("waFloat"); if (wf2) wf2.classList.remove("off");
    var tf2 = $("tgFloat"); if (tf2) tf2.classList.remove("off");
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

  /* ---------- how I work ---------- */
  function renderProcess(c) {
    var pr = c.process || {};
    setText("prTitle", tv(pr, "title"));
    setText("prSub", tv(pr, "sub"));
    var box = $("steps");
    if (!box) return;
    var sec = box.closest ? box.closest("section") : null;
    var steps = Array.isArray(pr.steps) ? pr.steps : [];
    if (sec) sec.style.display = steps.length ? "" : "none";
    if (!steps.length) return;
    box.innerHTML = '<div class="rail" aria-hidden="true"><i id="railFill"></i><i id="railDot"></i></div>' +
      steps.map(function (st, i) {
        var n = ("0" + (i + 1)).slice(-2);
        return '<article class="step" data-n="' + n + '"><span class="step-n"><i>' + n + '</i></span>' +
          '<div class="step-b"><b>' + esc(tv(st, "t")) + '</b><p>' + esc(tv(st, "d")) + '</p></div></article>';
      }).join("");
    var meta = $("stepsMeta");
    if (meta) {
      var bits = [];
      var real = function (v) { var x = String(v || "").trim(); return x && !/^\[.*\]$/.test(x) ? x : ""; };
      var dlc = real(tv(pr, "delivery")), rvc = real(tv(pr, "revisions"));
      if (dlc) bits.push('<span class="meta-chip">' + esc(dlc) + "</span>");
      if (rvc) bits.push('<span class="meta-chip">' + esc(rvc) + "</span>");
      meta.innerHTML = bits.join("");
      meta.style.display = bits.length ? "" : "none";
    }
    initRail();
  }

  /* ---------- questions (only the ones he has an answer for) ---------- */
  /* a phone number written in an answer stays plain text: it is grouped in
     threes and fours so it reads easily, it is never a link or a tap target
     (his instruction, Dec 29 2026), and it is kept left-to-right so the digits
     stay in order inside an Arabic line */
  function plainNumbers(escaped) {
    return escaped.replace(/(?:\+20|0)1[0125]\d{8}/g, function (m) {
      var d = m.replace(/\D/g, "");
      if (d.charAt(0) !== "0") d = "0" + d.slice(2);
      return '<span class="faq-num" dir="ltr">' + d.slice(0, 3) + " " + d.slice(3, 7) + " " + d.slice(7) + "</span>";
    });
  }
  function renderFaq(c) {
    var sec = $("faq"), box = $("faqList");
    if (!box) return;
    var f = (c && c.faq) || {};
    var items = Array.isArray(f.items) ? f.items.filter(function (it) {
      return it && String(tv(it, "q") || "").trim() && String(tv(it, "a") || "").trim();
    }) : [];
    if (sec) sec.hidden = !items.length;
    if (!items.length) { box.innerHTML = ""; return; }
    setText("faqTitle", tv(f, "title"));
    setText("faqSub", tv(f, "sub"));
    box.innerHTML = items.map(function (it) {
      return '<div class="faq-row"><b>' + esc(tv(it, "q")) + '</b><p>' + plainNumbers(esc(tv(it, "a"))) + "</p></div>";
    }).join("");
  }

  /* ---------- visit counter ---------- */
  /* nothing loads until his own counter address is in content.json, so the
     public page never carries a dead script tag */
  function initAnalytics(c) {
    var url = String(((c || {}).analytics || {}).goatcounter || "").trim();
    if (!/^https:\/\/[A-Za-z0-9-]+\.goatcounter\.com\/count\/?$/.test(url)) return;
    if (document.querySelector("script[data-goatcounter]")) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", url);
    document.head.appendChild(s);
  }

  function initRail() {
    if (!$("steps")) return;
    function upd() {
      var fill = $("railFill"), b2 = $("steps");
      if (!fill || !b2) return;
      var vh = window.innerHeight || 0;
      var r = b2.getBoundingClientRect();
      var seen = Math.min(Math.max(vh * 0.78 - r.top, 0), r.height);
      var pct = r.height ? Math.round((seen / r.height) * 100) : 0;
      fill.style.height = pct + "%";
      var dot = $("railDot");
      if (dot) { dot.style.top = pct + "%"; dot.style.opacity = pct > 1 && pct < 99 ? "1" : "0"; }
      Array.prototype.forEach.call(b2.querySelectorAll(".step"), function (st) {
        var sr = st.getBoundingClientRect();
        var on = sr.top < vh * 0.86;
        st.classList.toggle("seen", on);
        if (on) st.classList.add("lit");
      });
    }
    upd();
    if (!window.__railTick) {
      window.__railTick = setInterval(upd, 400);
      window.addEventListener("scroll", upd, { passive: true });
      window.addEventListener("resize", upd);
    }
  }

  /* ---------- platform marks (inline, monochrome, no external requests) ---------- */
  function platNorm(v) {
    var x = String(v == null ? "" : v).toLowerCase();
    x = x.replace(/[\u064B-\u0652\u0640\u0670]/g, "");
    x = x.replace(/[\u0623\u0625\u0622\u0627]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
    return x.replace(/[\s\-_.]+/g, "");
  }
  var PLAT_KEYS = [
    ["instagram", ["instagram", "insta", "ig", "انستجرام", "انستقرام", "انستغرام"]],
    ["facebook", ["facebook", "fb", "فيسبوك", "فيس بوك"]],
    ["tiktok", ["tiktok", "tik tok", "تيك توك", "تيكتوك"]],
    ["snapchat", ["snapchat", "snap", "سناب شات", "سناب"]],
    ["youtube", ["youtube", "yt", "يوتيوب", "يوتيوب"]],
    ["linkedin", ["linkedin", "لينكد ان", "لينكدان", "لينكدان"]]
  ];
  var PLAT_SVG = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.1" cy="6.9" r="1.05" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0-1.6 19.87v-6.98H7.9V12h2.5V9.83c0-2.48 1.48-3.85 3.74-3.85 1.08 0 2.22.19 2.22.19v2.44h-1.25c-1.23 0-1.61.76-1.61 1.55V12h2.74l-.44 2.89h-2.3v6.98A10 10 0 0 0 12 2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.55 2.8c.35 1.72 1.4 3.02 3.05 3.52.55.18 1.15.27 1.8.27v2.86c-1.2 0-2.33-.2-3.42-.7-.5-.22-.98-.49-1.44-.8v6.55c0 3.4-2.62 5.9-5.95 5.9-2.92 0-5.29-2.3-5.29-5.24 0-3.02 2.55-5.42 5.6-5.1.29.03.57.07.85.14v3.02c-.28-.1-.57-.16-.86-.16-1.38 0-2.45 1.06-2.45 2.4 0 1.36 1.06 2.42 2.4 2.42 1.6 0 2.6-1.14 2.6-2.92V2.8h3.11z"/></svg>',
    snapchat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.7c2.62 0 4.2 1.9 4.28 4.4.05.92 0 1.83-.05 2.44.3.1.66-.2.98-.42.5-.34 1.14-.1 1.24.5.1.52-.32.92-.82 1.14-.4.18-.88.3-1.2.6.5 1.42 1.42 2.6 2.72 3.32.42.23.9.35 1.4.44.42.08.62.4.52.8-.1.5-.7.72-1.22.88-.4.12-.68.22-.78.6-.1.48-.32.8-.9.8-.42 0-.88-.1-1.3-.1-.6 0-1 .12-1.4.5-.6.6-1.2 1.1-2.1 1.1-.68 0-1.2-.2-1.88-.48-.6-.24-1.08-.32-1.68-.32s-1.08.08-1.68.32c-.68.28-1.2.48-1.88.48-.9 0-1.5-.5-2.1-1.1-.4-.38-.8-.5-1.4-.5-.42 0-.88.1-1.3.1-.58 0-.8-.32-.9-.8-.1-.38-.38-.48-.78-.6-.52-.16-1.12-.38-1.22-.88-.1-.4.1-.72.52-.8.5-.09.98-.21 1.4-.44 1.3-.72 2.22-1.9 2.72-3.32-.32-.3-.8-.42-1.2-.6-.5-.22-.92-.62-.82-1.14.1-.6.74-.84 1.24-.5.32.22.68.52.98.42-.05-.61-.1-1.52-.05-2.44C7.8 4.6 9.38 2.7 12 2.7z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2c-.22-.9-.9-1.6-1.8-1.82C18.2 5 12 5 12 5s-6.2 0-7.8.38c-.9.22-1.58.92-1.8 1.82C2 8.8 2 12 2 12s0 3.2.4 4.8c.22.9.9 1.6 1.8 1.82C5.8 19 12 19 12 19s6.2 0 7.8-.38c.9-.22 1.58-.92 1.8-1.82.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10.1 15.3V8.7L15.6 12l-5.5 3.3z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 3H3.6c-.33 0-.6.27-.6.6v16.8c0 .33.27.6.6.6h16.8c.33 0 .6-.27.6-.6V3.6c0-.33-.27-.6-.6-.6zM8.34 18.34H5.67V9.75h2.67v8.59zM7 8.58a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1zm11.34 9.76h-2.66v-4.5c0-1.08-.02-2.46-1.5-2.46-1.5 0-1.73 1.17-1.73 2.38v4.58H9.8V9.75h2.55v1.17h.04c.36-.67 1.22-1.38 2.52-1.38 2.7 0 3.2 1.77 3.2 4.07v4.73z"/></svg>',
    generic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.6 2.6 14.6 0 17.2M12 3.4c-2.6 2.6-2.6 14.6 0 17.2"/></svg>'
  };
  var TYPE_KEYS = [
    ["reel", ["ريل", "ستوري", "reel", "story", "short"]],
    ["long", ["طويلة", "طويل", "long", "youtube video"]],
    ["ad", ["اعلان", "سوشيال ميديا", "ad", "ads", "social"]],
    ["motion", ["موشن", "motion", "graphic", "انيميشن"]],
    ["ai", ["ذكاء اصطناعي", "ai", "artificial"]],
    ["other", ["تانية", "اخري", "other", "else"]]
  ];
  var TYPE_SVG = {
    reel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="6.6" y="2.6" width="10.8" height="18.8" rx="2.4"/><path d="M10.6 9.3v5.4l4.3-2.7z" fill="currentColor" stroke="none"/></svg>',
    long: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="2.4" y="5.6" width="19.2" height="12.8" rx="2.4"/><path d="M10.2 9.4v5.2l4.4-2.6z" fill="currentColor" stroke="none"/></svg>',
    ad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 9.6v4.8h3.2L14 18.6V5.4L7.2 9.6z"/><path d="M17.2 8.4a5 5 0 0 1 0 7.2" stroke-linecap="round"/><path d="M19.6 6a8.4 8.4 0 0 1 0 12" stroke-linecap="round"/></svg>',
    motion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.8 14.2 9l6.2 2.2-6.2 2.2L12 19.6 9.8 13.4 3.6 11.2 9.8 9z"/><circle cx="18.4" cy="5.4" r="1.5"/></svg>',
    ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="6.4" y="6.4" width="11.2" height="11.2" rx="2.4"/><path d="M10.4 3.2v3.2M13.6 3.2v3.2M10.4 17.6v3.2M13.6 17.6v3.2M3.2 10.4h3.2M3.2 13.6h3.2M17.6 10.4h3.2M17.6 13.6h3.2" stroke-linecap="round"/><path d="M12 9.8l.9 1.8 1.8.9-1.8.9-.9 1.8-.9-1.8-1.8-.9 1.8-.9z" fill="currentColor" stroke="none"/></svg>',
    other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><path d="M8.4 12h7.2M12 8.4v7.2"/></svg>'
  };
  function typeIcon(label) {
    var n = platNorm(label);
    for (var i = 0; i < TYPE_KEYS.length; i++) {
      var keys = TYPE_KEYS[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (n.indexOf(platNorm(keys[j])) >= 0) return TYPE_SVG[TYPE_KEYS[i][0]];
      }
    }
    return TYPE_SVG.other;
  }
  function platIcon(label) {
    var n = platNorm(label);
    for (var i = 0; i < PLAT_KEYS.length; i++) {
      var keys = PLAT_KEYS[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (n.indexOf(platNorm(keys[j])) >= 0) return PLAT_SVG[PLAT_KEYS[i][0]];
      }
    }
    return PLAT_SVG.generic;
  }

  /* ---------- brief ---------- */
  var brief = { type: -1, platform: -1, delivery: -1 };

  function briefList(group) {
    var bf = (C && C.brief) || {};
    if (group === "type") return tvArr(bf, "types");
    if (group === "platform") return tvArr(bf, "platforms");
    return tvArr(bf, "deliveryOptions");
  }
  function briefPick(group) {
    var list = briefList(group);
    var i = brief[group];
    return (i >= 0 && i < list.length) ? list[i] : "";
  }
  function briefDelivery() {
    var custom = ($("f-deliv-custom") && $("f-deliv-custom").value || "").trim();
    return custom || briefPick("delivery");
  }

  function briefSummary() {
    var el = $("briefSum");
    if (!el) return;
    var len = ($("f-length") && $("f-length").value || "").trim();
    var dl = ($("f-deadline") && $("f-deadline").value || "").trim();
    var dv = briefDelivery();
    var bd = ($("f-budget") && $("f-budget").value || "").trim();
    var bits = [];
    if (briefPick("type")) bits.push(briefPick("type"));
    if (len) bits.push(len);
    if (briefPick("platform")) bits.push(briefPick("platform"));
    if (dv) bits.push(dv);
    if (dl) bits.push(dl);
    if (bd) bits.push(bd);
    el.innerHTML = bits.length
      ? '<span class="sum-l">' + esc(isEn() ? "Your brief" : "البريف بتاعك") + "</span>" + bits.map(function (x) { return '<span class="sum-i">' + esc(x) + "</span>"; }).join("")
      : '<span class="sum-empty">' + esc(t("bfSumEmpty")) + "</span>";
  }

  function renderBrief(c) {
    var bf = c.brief || {};
    setText("bfTitle", tv(bf, "title"));
    setText("bfSub", tv(bf, "sub"));
    var types = tvArr(bf, "types"), plats = tvArr(bf, "platforms");
    var tBox = $("f-type-chips"), pBox = $("f-plat-chips"), dBox = $("f-deliv-chips");
    function chips(box, list, group) {
      if (!box) return;
      box.innerHTML = list.map(function (x, i) {
        var on = brief[group] === i;
        return '<button type="button" class="chip-btn' + (on ? " on" : "") + '" data-group="' + group + '" data-i="' + i + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(x) + "</button>";
      }).join("");
    }
    /* icon tiles: one shape for the video types and one for the platforms */
    function tiles(box, list, group, iconFn) {
      if (!box) return;
      box.className = "chips chips-plat";
      box.innerHTML = list.map(function (x, i) {
        var on = brief[group] === i;
        return '<button type="button" class="chip-btn plat-tile' + (on ? " on" : "") + '" data-group="' + group + '" data-i="' + i +
          '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<span class="pt-ic" aria-hidden="true">' + iconFn(x) + "</span>" +
          '<span class="pt-l">' + esc(x) + "</span>" +
          '<span class="pt-k" aria-hidden="true">✓</span></button>';
      }).join("");
    }
    tiles(tBox, types, "type", typeIcon);
    tiles(pBox, plats, "platform", platIcon);
    chips(dBox, briefList("delivery"), "delivery");
    var noteEl = $("bfNote");
    if (noteEl) { var nt = tv(bf, "note") || t("bfNote"); noteEl.textContent = nt; noteEl.style.display = nt ? "" : "none"; }
    var sndEl = $("bfSend"), snd = tv(bf, "send");
    if (sndEl && snd) sndEl.textContent = snd;
    var custEl = $("f-deliv-custom");
    if (custEl) custEl.placeholder = tv(bf, "deliveryCustom") || t("bfDeliveryCustom");
    var dlLab = $("bfDelivLabel");
    if (dlLab) dlLab.textContent = tv(bf, "deliveryLabel") || t("bfDelivery");
    var dlEl = $("f-deadline");
    if (dlEl) { dlEl.placeholder = t("bfDatePh"); dlEl.setAttribute("inputmode", "numeric"); }
    var lenEl = $("f-length"), bdEl = $("f-budget");
    if (lenEl) lenEl.placeholder = t("bfLengthPh");
    if (bdEl) bdEl.placeholder = t("bfBudgetPh");
    briefSummary();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".chip-btn");
    if (!b) return;
    var g = b.getAttribute("data-group"), v = +b.getAttribute("data-i");
    brief[g] = brief[g] === v ? -1 : v;
    Array.prototype.forEach.call(document.querySelectorAll('.chip-btn[data-group="' + g + '"]'), function (x) {
      var on = +x.getAttribute("data-i") === brief[g];
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on ? "true" : "false");
    });
    briefSummary();
  });
  document.addEventListener("input", function (e) {
    var id = e.target && e.target.id;
    if (id === "f-length" || id === "f-deadline" || id === "f-budget" || id === "f-deliv-custom") briefSummary();
    if (id === "mat-link-url") linkHint("");
  });

  function fieldError(el, msg) {
    if (!el) return;
    var box = el.closest ? el.closest(".field") : null;
    if (!box) box = el.parentNode;
    var e = box.querySelector(".ferr");
    if (!e) { e = document.createElement("p"); e.className = "ferr"; box.appendChild(e); }
    e.textContent = msg;
    /* scroll the field itself under the sticky header, not the message below it */
    var hdr = document.querySelector("header.top");
    var off = (hdr ? hdr.getBoundingClientRect().height : 63) + 28;
    var top = box.getBoundingClientRect().top + (window.pageYOffset || 0) - off;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
  function clearErrors() {
    Array.prototype.forEach.call(document.querySelectorAll(".ferr"), function (e) { e.textContent = ""; });
  }

  /* the optional files link: accept what a client actually pastes — with or
     without https://, with stray spaces — and never let it stop the send */
  function normLink(raw) {
    var s = String(raw || "").trim();
    if (!s) return { url: "", bad: false };
    var cand = s.replace(/\s+/g, "");
    var m = /^(?:https?:\/\/)?([^\/?#]+)(?:[\/?#].*)?$/i.exec(cand);
    var host = m ? m[1] : "";
    if (host && host.indexOf(".") > 0 && /^[\w.\-]+$/.test(host)) {
      return { url: /^https?:\/\//i.test(cand) ? cand : "https://" + cand, bad: false };
    }
    return { url: s, bad: true };
  }
  function linkHint(msg) {
    var box = $("mat-link");
    if (!box) return;
    var e = box.querySelector(".ferr");
    if (!e) { e = document.createElement("p"); e.className = "ferr"; box.appendChild(e); }
    e.textContent = msg || "";
  }

  var MATS = [
    { id: "up-file", key: "video", kind: "video", label: "matVideo", n: "mat-video-n" },
    { id: "mat-logo", key: "logo", kind: "image", label: "matLogo", n: "mat-logo-n" },
    { id: "mat-brand", key: "brand", kind: "auto", label: "matBrand", n: "mat-brand-n" },
    { id: "mat-srt", key: "srt", kind: "raw", label: "matSrt", n: "mat-srt-n" },
    { id: "mat-style-clip", key: "styleClip", kind: "video", label: "matStyleClip", n: "mat-style-clip-n" }
  ];
  function matKind(file, fallback) {
    var ty = (file && file.type) || "";
    if (/^image\//.test(ty)) return "image";
    if (/^video\//.test(ty)) return "video";
    return "raw";
  }
  function matLabel(m) {
    var bf = (C && C.brief) || {};
    var custom = bf.labels || {};
    var v = isEn() ? (custom[m.key + "En"] || "") : (custom[m.key] || "");
    return v || t(m.label);          /* his wording if he set one, otherwise the language default */
  }
  function matFile(m) {
    var el = $(m.id);
    return el && el.files && el.files[0] ? el.files[0] : null;
  }
  function matName(file) {
    var n = file.name || "";
    return (n.length > 26 ? n.slice(0, 23) + "…" : n) + " · " + t("sizeLab")((file.size / 1048576).toFixed(1));
  }
  function matTotal() {
    var total = 0, count = 0;
    MATS.forEach(function (m) { var f = matFile(m); if (f) { total += f.size; count++; } });
    var el = $("matTotal");
    if (el) el.textContent = count ? t("matTotal")((total / 1048576).toFixed(1)) : "";
  }
  function initMats() {
    MATS.forEach(function (m) {
      var inp = $(m.id);
      if (!inp) return;
      inp.addEventListener("change", function () {
        var f = matFile(m), lab = $(m.n);
        if (lab) lab.textContent = f ? matName(f) : t("matNone");
        var box = inp.closest ? inp.closest(".mat") : null;
        if (box) box.classList.toggle("has", !!f);
        matTotal();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-clear]"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-clear");
        var inp = $(id);
        if (inp) inp.value = "";
        var m = MATS.filter(function (x) { return x.id === id; })[0];
        if (m) { var n = $(m.n); if (n) n.textContent = t("matNone"); }
        var box = inp && inp.closest ? inp.closest(".mat") : null;
        if (box) box.classList.remove("has");
        var msg = $("up-msg"); if (msg) msg.textContent = "";
        matTotal();
      });
    });
    matTotal();
  }

  /* ---------- brief by email ----------
     A static page cannot send mail by itself, so the brief is also posted to a
     form-to-email endpoint he pastes in the dashboard. That endpoint is public
     by design: it only accepts a submission and holds no secret. When it is
     empty nothing is sent and the brief stays WhatsApp-only. */
  function briefEndpoint() {
    var bf = (C && C.brief) || {};
    var ep = String(bf.emailEndpoint || "").trim();
    return /^https:\/\/[^\s"'<>]+$/.test(ep) ? ep : "";
  }
  function postBriefEmail(body, meta) {
    var ep = briefEndpoint();
    if (!ep) return;
    var m = meta || {};
    var data = {
      _subject: "بريف جديد من الموقع" + (m.name ? " — " + m.name : ""),
      name: m.name || "",
      type: m.type || "",
      platform: m.platform || "",
      delivery: m.delivery || "",
      deadline: m.deadline || "",
      budget: m.budget || "",
      brief: body
    };
    try {
      /* keepalive: the request has to survive the jump into the WhatsApp app */
      fetch(ep, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  var form = $("cform");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = ($("f-name").value || "").trim();
      var len = ($("f-length").value || "").trim();
      var bd = ($("f-budget").value || "").trim();
      var note = $("formNote");
      var dlRaw = ($("f-deadline").value || "").trim();
      var dl = "";
      if (dlRaw) {
        var mm = dlRaw.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);
        var okDate = false;
        if (mm) {
          var dd = +mm[1], mo = +mm[2], yy = +mm[3];
          if (yy < 100) yy += 2000;
          var dt = new Date(yy, mo - 1, dd);
          okDate = mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31 && dt.getMonth() === mo - 1 && dt.getDate() === dd;
          if (okDate) dl = ("0" + dd).slice(-2) + "/" + ("0" + mo).slice(-2) + "/" + yy;
        }
        if (!okDate) { fieldError($("f-deadline"), t("bfDateBad")); return; }
      }
      var link = normLink($("mat-link-url") && $("mat-link-url").value);
      var bType = briefPick("type"), bPlat = briefPick("platform"), bDeliv = briefDelivery();
      clearErrors();
      linkHint(link.bad ? t("matLinkBad") : "");
      if (!name) { fieldError($("f-name"), t("bfNeedNameOnly")); return; }
      if (!bType) { fieldError($("f-type-chips"), t("bfNeedType")); return; }
      if (note) note.textContent = "";

      var btn = $("bfSend"), oldTxt = btn ? btn.textContent : "";
      var msg = $("up-msg"), bar = $("up-bar"), wrap = $("up-bar-wrap");

      function compose(linkUrl, mats) {
        var styleTxt = ($("mat-style-text") && $("mat-style-text").value || "").trim();
        var matLines = "";
        if (mats) { Object.keys(mats).forEach(function (k) { matLines += mats[k].label + ": " + mats[k].url + "\n"; }); }
        var first = tv(C.brand, "name").split(" ")[0] || "";
        var body = isEn()
          ? ("Hi " + first + ", I'd like to brief you on a video.\n\n" +
             "Type: " + bType + "\n" +
             (len ? "Length: " + len + "\n" : "") +
             (bPlat ? "Platform: " + bPlat + "\n" : "") +
             (bDeliv ? "Delivery: " + bDeliv + "\n" : "") +
             (dl ? "Deadline: " + dl + "\n" : "") +
             (bd ? "Budget: " + bd + "\n" : "") +
             (linkUrl ? t("matLinkLab") + ": " + linkUrl + "\n" : "") +
             (styleTxt ? "Style: " + styleTxt + "\n" : "") +
             matLines +
             "\n— " + name)
          : ("أهلاً " + first + "، عندي بريف فيديو.\n\n" +
             "النوع: " + bType + "\n" +
             (len ? "المدة: " + len + "\n" : "") +
             (bPlat ? "المنصة: " + bPlat + "\n" : "") +
             (bDeliv ? "التسليم: " + bDeliv + "\n" : "") +
             (dl ? "الموعد النهائي: " + dl + "\n" : "") +
             (bd ? "الميزانية: " + bd + "\n" : "") +
             (linkUrl ? t("matLinkLab") + ": " + linkUrl + "\n" : "") +
             (styleTxt ? "الستايل: " + styleTxt + "\n" : "") +
             matLines +
             "\n— " + name);
        postBriefEmail(body, {
          name: name, type: bType, platform: bPlat,
          delivery: bDeliv, deadline: dl, budget: bd
        });
        sendToWhatsApp(body);
      }

      /* On a phone the brief goes into the app itself (whatsapp://); the wa.me
         link is only the safety net, and it must not fire so early that it
         cuts in while the app is still opening. On a computer wa.me is right. */
      function isPhone() {
        return /Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent || "");
      }
      function sendToWhatsApp(body) {
        var num = pick(C, "contact.whatsapp", "");
        var url = wa(body);
        var fb = $("bfFallback");
        if (fb) { fb.href = url; fb.style.display = "none"; }
        function showFb() { if (fb) { fb.href = url; fb.style.display = "inline-flex"; } }
        if (!isPhone()) {
          var w = window.open(url, "_blank", "noopener");
          if (!w) showFb();
          return;
        }
        var appUrl = "whatsapp://send?" + (num ? "phone=" + num + "&" : "") + "text=" + encodeURIComponent(body);
        var left = false;
        var mark = function () { left = true; };
        document.addEventListener("visibilitychange", mark);
        window.addEventListener("pagehide", mark);
        window.addEventListener("blur", mark);
        window.location.href = appUrl;
        setTimeout(function () {
          if (left || document.hidden || document.visibilityState === "hidden") return;
          showFb();
          window.location.href = url;
        }, 3000);
      }

      /* every chosen file goes up, each to the resource type it belongs to */
      var queue = [];
      MATS.forEach(function (m) {
        var f = matFile(m);
        if (!f) return;
        if (f.size > CLD.max) { if (msg) msg.textContent = t("matBig")(f.name, (f.size / 1048576).toFixed(0), 100); return; }
        queue.push({ m: m, f: f });
      });
      if (!queue.length) { compose(link.url); return; }

      var links = {}, done = 0;
      if (wrap) wrap.classList.add("on");
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = t("upStart");

      var chain = Promise.resolve();
      queue.forEach(function (job) {
        chain = chain.then(function () {
          return clientUpload(job.f, function (p) {
            var overall = Math.round(((done + p / 100) / queue.length) * 100);
            if (bar) bar.style.width = overall + "%";
            if (msg) msg.textContent = t("upPct")(overall);
            if (btn) btn.textContent = t("upPct")(overall);
          }, matKind(job.f, job.m.kind)).then(function (link) {
            links[job.m.key] = { label: matLabel(job.m), name: job.f.name, url: link };
            done++;
          }).catch(function (err) {
            var st = err && typeof err.status === "number" ? err.status : -2;
            var why = (err && err.why) || "";
            var reason = (st === 420 || /limit|quota|credit/i.test(why)) ? t("upQuota")
              : st === 0 ? t("upNet")
              : st === -1 ? t("upTimeout")
              : t("upStatus")(st);
            if (msg) msg.textContent = reason;
            done++;
          });
        });
      });

      chain.then(function () {
        if (bar) bar.style.width = "100%";
        if (msg && Object.keys(links).length) msg.textContent = t("upDone")("");
        compose(link.url, links);
        MATS.forEach(function (m) { var inp = $(m.id); if (inp) inp.value = ""; });
        Array.prototype.forEach.call(document.querySelectorAll(".mat-n"), function (n) { n.textContent = t("matNone"); });
        Array.prototype.forEach.call(document.querySelectorAll(".mat.has"), function (b2) { b2.classList.remove("has"); });
        matTotal();
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
        setTimeout(function () { if (wrap) wrap.classList.remove("on"); if (bar) bar.style.width = "0"; }, 2500);
      });
    });
  }

  /* ---------- client video upload (unsigned, upload-only) ---------- */
  var CLD = { cloud: "lqownd03", preset: "client_videos", tag: "client-upload", folder: "client-uploads", max: 100 * 1048576 };

  function initUpload() {
    var inp = $("up-file");
    if (!inp) return;
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      var lab = $("up-fname");
      if (lab) lab.textContent = f
        ? (f.name.length > 34 ? f.name.slice(0, 31) + "…" : f.name) + " · " + t("sizeLab")((f.size / 1048576).toFixed(1))
        : t("upPick");
      var msg = $("up-msg"); if (msg) msg.textContent = "";
    });
  }

  /* Uploads one file to Cloudinary with progress; resolves the secure URL. */
  function clientUpload(file, onProgress, kind) {
    return new Promise(function (resolve, reject) {
      var fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLD.preset);
      fd.append("tags", CLD.tag);
      /* every client upload lands in one folder, so the media library can be
         opened straight on it instead of searching for a tag */
      fd.append("folder", CLD.folder);
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + CLD.cloud + "/" + (kind || "video") + "/upload");
      xhr.upload.onprogress = function (e) {
        if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100));
      };
      xhr.onload = function () {
        var j = null;
        try { j = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status >= 200 && xhr.status < 300 && j && (j.secure_url || j.url)) return resolve(j.secure_url || j.url);
        var why = (j && j.error && j.error.message) || "";
        reject({ status: xhr.status, why: why });
      };
      xhr.onerror = function () { reject({ status: 0, why: "" }); };
      xhr.ontimeout = function () { reject({ status: -1, why: "" }); };
      xhr.send(fd);
    });
  }

  /* ---------- motion ---------- */
  function initMotion() {
    var root = document.documentElement;
    if (!root.className || root.className.indexOf("js-motion") < 0) return;
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var items = document.querySelectorAll(".sec-head, .svc, .card, .field, .clients .box, .cta, .about-body > *, .facts span");
    if (calm || !("IntersectionObserver" in window)) return;   /* leave everything visible */
    var groups = {};
    Array.prototype.forEach.call(items, function (el, i) {
      var key = el.parentNode ? (el.parentNode.id || el.parentNode.className || i) : i;
      groups[key] = (groups[key] || 0) + 1;
      var delay = Math.min((groups[key] - 1) * 70, 350);
      el.classList.add("m-in");
      if (delay) el.style.transitionDelay = delay + "ms";
    });
    /* safety net: if the observer never fires (odd browsers, headless,
       reduced-power modes), the content still appears */
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll(".m-in:not(.m-on)"), function (el) { el.classList.add("m-on"); });
    }, 1400);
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
  function renderFoot(c) {
    var num = String(((c || {}).contact || {}).whatsapp || "201157364892").replace(/[^0-9]/g, "");
    var wa = $("footWa");
    if (wa) {
      wa.textContent = num.length > 6
        ? "+" + num.slice(0, 2) + " " + num.slice(2, 5) + " " + num.slice(5, 8) + " " + num.slice(8)
        : "";
      wa.style.display = wa.textContent ? "" : "none";
    }
    var up = $("footUpd");
    if (up) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(((c || {}).meta || {}).updated || ""));
      if (m) {
        up.textContent = (isEn() ? "Updated " : "آخر تحديث: ") + m[3] + "/" + m[2] + "/" + m[1];
        up.style.display = "";
      } else {
        up.style.display = "none";
      }
    }
  }

  function renderAll() {
    applyStatic();
    renderBrand(C); renderHero(C); renderWork(C); renderServices(C);
    renderProcess(C); renderFaq(C); renderClients(C); renderAbout(C); renderContact(C); renderBrief(C);
    initWaFloat();
    renderFoot(C);
    var y = $("yr"); if (y) y.textContent = new Date().getFullYear();
  }
  /* the section bar lives inside the sticky header and only appears once the
     hero is behind him, so nothing doubles up at the top */
  (function sectionBar() {
    var top = document.querySelector(".top");
    if (!top) return;
    var on = false;
    function upd() {
      var y = window.pageYOffset || 0;
      var want = y > 140;
      if (want !== on) { on = want; top.classList.toggle("scrolled", on); }
    }
    window.addEventListener("scroll", upd, { passive: true });
    upd();
  })();

  var langBtn = $("langBtn");
  if (langBtn) langBtn.addEventListener("click", function () { setLang(isEn() ? "ar" : "en"); });
  /* render once, with the real content in hand: painting the built-in defaults
     first made every visit download the big hero image and then throw it away */
  fetch("content.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("x"); return r.json(); })
    .then(function (data) { if (data && typeof data === "object") C = data; })
    .catch(function () {})
    .then(function () { renderAll(); initMotion(); initUpload(); initMats(); initAnalytics(C); });
})();
