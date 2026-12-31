"use strict";
(function () {
  var OWNER = "mahmodyousaf29-stack";
  var REPO = "mahmodyousaf29-stack.github.io";
  var BRANCH = "main";
  var API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  var KEY = "portfolio_pat_dev";      /* saved on this device so he pastes the token once */
  var SESSION_KEY = "portfolio_pat_s";/* old session-only key, purged on load */
  var LEGACY_KEY = "portfolio_pat";   /* old classic-token key, purged on load */
  var MAX_VIDEO = 38 * 1048576, MAX_IMG = 8 * 1048576;   /* GitHub rejects a base64 file body past ~39 MB */
  var CLOUD = "lqownd03";                               /* his own work videos live on Cloudinary */
  var SITE = "https://mahmodyousaf29-stack.github.io/";
  /* his own product environment in the Cloudinary console: the media library
     opens straight on it (the id comes from his console session) */
  var CLOUD_LIB = "https://console.cloudinary.com/app/c-2b0ef7a1faa7b3b6ef0914c773992b/assets/media_library/homepage";
  var ASSET_V = 44;   /* same number as site.css?v= in the html files; bumping it regenerates every share page */
  var CLOUD_VIDEO = "https://api.cloudinary.com/v1_1/" + CLOUD + "/video/upload";
  var PRESET_WORK = "work_videos";                      /* unsigned, folder portfolio-work */
  var MAX_CLOUD = 100 * 1048576;                        /* Cloudinary takes videos up to 100 MB */

  var $ = function (id) { return document.getElementById(id); };
  var C = null, SHA = null, dirty = false, busy = false, pendingSave = false;

  /* ---------- token ---------- */
  function getToken() {
    try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY);
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) {}
  }
  function purgeLegacy() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) {}
  }

  function gh(path, tok, opts) {
    opts = opts || {};
    var h = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    if (opts.body) h["Content-Type"] = "application/json";
    return fetch("https://api.github.com" + path, {
      method: opts.method || "GET", headers: h, body: opts.body || undefined, cache: "no-store"
    });
  }

  var MSG_READONLY = "التوكن ده قراءة بس، فمش هيعرف يرفع أو يحفظ. افتح التوكن من github.com/settings/personal-access-tokens → Repository permissions → Contents → اختار Read and write، وبعد كده الصق التوكن هنا تاني.";

  /* Checks the token is his, can see this one repo, and can write to it. */
  function verify(tok) {
    var user = null;
    return gh("/user", tok).then(function (r) {
      if (r.status === 401) throw new Error("التوكن غلط أو اتقفل — اعمل واحد جديد.");
      if (!r.ok) throw new Error("جيت هب مردّش (" + r.status + ")");
      return r.json();
    }).then(function (u) {
      if ((u.login || "").toLowerCase() !== OWNER.toLowerCase()) {
        throw new Error("التوكن بتاع حساب تاني (@" + u.login + ") — لازم يكون بتاع @" + OWNER);
      }
      user = u;
      return gh("/repos/" + OWNER + "/" + REPO, tok);
    }).then(function (r) {
      if (r.status === 404) {
        throw new Error("التوكن مش شايف الريبو ده. وقت ما تعمله اختار Only select repositories → " + REPO);
      }
      if (r.status === 403) throw new Error("التوكن مش عنده صلاحية كفاية على الريبو ده.");
      if (!r.ok) throw new Error("مش عارف يقرا الريبو (" + r.status + ")");
      return r.json();
    }).then(function (repo) {
      var p = repo.permissions || {};
      if (!p.push) throw new Error(MSG_READONLY);
      /* permissions.push describes the account, not the token — so prove the
         write for real: an unreferenced 5-byte blob needs Contents: write and
         leaves nothing behind in the repo. */
      return gh("/repos/" + OWNER + "/" + REPO + "/git/blobs", tok, {
        method: "POST", body: JSON.stringify({ content: "cHJvYmU=", encoding: "base64" })
      }).then(function (r) {
        if (r.status === 401 || r.status === 403) throw new Error(MSG_READONLY);
        if (r.status === 404) throw new Error("التوكن مش شايف الريبو ده. وقت ما تعمله اختار Only select repositories → " + REPO);
        if (!r.ok) throw new Error("جيت هب رفض اختبار الكتابة (" + r.status + ")");
        return user;
      });
    });
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function b64ToUtf8(b64) {
    var bin = atob(String(b64).replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function utf8ToB64(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function setPath(obj, path, val) {
    var parts = path.split("."), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = /^\d+$/.test(parts[i]) ? +parts[i] : parts[i];
      if (cur[k] == null) cur[k] = {};
      cur = cur[k];
    }
    var last = parts[parts.length - 1];
    cur[/^\d+$/.test(last) ? +last : last] = val;
  }
  function getPath(obj, path) {
    var parts = path.split("."), cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return "";
      cur = cur[/^\d+$/.test(parts[i]) ? +parts[i] : parts[i]];
    }
    return cur == null ? "" : cur;
  }
  function markDirty(v) {
    dirty = v !== false;
    var d = $("dot"); if (d) d.classList.toggle("dirty", dirty);
    var m = $("saveMsg"); if (m && dirty) m.textContent = "فيه تعديلات مش متحفظة";
  }
  function note(t) { var m = $("saveMsg"); if (m) m.textContent = t; }

  /* ---------- api ---------- */
  function ghGetJson(path) {
    return fetch(API + "/contents/" + path + "?ref=" + BRANCH + "&t=" + Date.now(), {
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json" }, cache: "no-store"
    }).then(function (r) {
      if (r.status === 404) return { data: null, sha: null };
      if (!r.ok) throw new Error("مش عارف يقرا " + path + " (" + r.status + ")");
      return r.json().then(function (j) { return { data: JSON.parse(b64ToUtf8(j.content)), sha: j.sha }; });
    });
  }

  function ghPutFile(path, blob, msg, onProgress) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error("مش عارف يقرا الملف")); };
      fr.onload = function () {
        var b64 = String(fr.result).split(",")[1];
        var body = JSON.stringify({ message: msg, content: b64, branch: BRANCH });
        var xhr = new XMLHttpRequest();
        xhr.open("PUT", API + "/contents/" + path);
        xhr.setRequestHeader("Authorization", "Bearer " + getToken());
        xhr.setRequestHeader("Accept", "application/vnd.github+json");
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.upload.onprogress = function (e) { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
        xhr.onload = function () {
          if (xhr.status < 300) resolve(JSON.parse(xhr.responseText));
          else reject(new Error(ghErr(xhr)));
        };
        xhr.onerror = function () { reject(new Error("الشبكة قطعت — جرب تاني")); };
        xhr.send(body);
      };
      fr.readAsDataURL(blob);
    });
  }

  function ghPutJson(path, obj, msg, sha) {
    var body = JSON.stringify({ message: msg, content: utf8ToB64(JSON.stringify(obj, null, 2)), branch: BRANCH, sha: sha || undefined });
    return fetch(API + "/contents/" + path, {
      method: "PUT",
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: body
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error("الحفظ فشل (" + r.status + ") " + t.slice(0, 120)); });
      return r.json();
    });
  }

  function ghErr(xhr) {
    try { var j = JSON.parse(xhr.responseText); return j.message || ("خطأ " + xhr.status); }
    catch (e) { return "خطأ " + xhr.status; }
  }

  function ghGetText(path) {
    return fetch(API + "/contents/" + path + "?ref=" + BRANCH + "&t=" + Date.now(), {
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json" }, cache: "no-store"
    }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("مش عارف يقرا " + path + " (" + r.status + ")");
      return r.json().then(function (j) { return { text: b64ToUtf8(j.content), sha: j.sha }; });
    });
  }

  function ghPutText(path, text, msg, sha) {
    return fetch(API + "/contents/" + path, {
      method: "PUT",
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, content: utf8ToB64(text), branch: BRANCH, sha: sha || undefined })
    }).then(function (r) {
      if (!r.ok) throw new Error("صفحة المشاركة ما اتحفظتش (" + r.status + ")");
      return r.json();
    });
  }

  function ghDelFile(path, sha, msg) {
    return fetch(API + "/contents/" + path, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, sha: sha, branch: BRANCH })
    }).then(function (r) {
      if (!r.ok && r.status !== 404) throw new Error("مش عارف يمسح " + path);
      return true;
    });
  }

  function ghListDir(path) {
    return fetch(API + "/contents/" + path + "?ref=" + BRANCH + "&t=" + Date.now(), {
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json" }, cache: "no-store"
    }).then(function (r) {
      if (r.status === 404) return [];
      if (!r.ok) throw new Error("مش عارف يقرا مجلد " + path + " (" + r.status + ")");
      return r.json().then(function (j) { return Array.isArray(j) ? j : []; });
    });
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

  /* ---------- a shareable page per piece ---------- */
  /* WhatsApp and Facebook read the link-preview tags without running any
     script, so every piece gets a real static page at w/<id>/ with its own
     og: title, text and image. Save writes them, so they follow his edits. */
  function safeId(id) { return String(id == null ? "" : id).replace(/[^A-Za-z0-9_-]/g, ""); }
  function pageUrl(id) { return SITE + "w/" + safeId(id) + "/"; }

  function playSrc(u) {
    if (!u || u.indexOf("res.cloudinary.com") < 0 || u.indexOf("/video/upload/") < 0) return u;
    if (/\/video\/upload\/[a-z]{1,3}_[^/]*\//i.test(u)) return u;
    return u.replace("/video/upload/", "/video/upload/w_720,q_auto:good,br_600k,f_auto/");
  }

  /* a 1200x630 frame from the video: WhatsApp crops a tall poster badly, and
     Cloudinary can take the frame from the file it already holds */
  function ogImage(u, poster) {
    if (u && u.indexOf("res.cloudinary.com") >= 0 && u.indexOf("/video/upload/") >= 0) {
      var parts = String(u).split("/video/upload/");
      var rest = parts[1] || "";
      if (/^[a-z]{1,3}_[^/]*\//i.test(rest)) rest = rest.slice(rest.indexOf("/") + 1);
      rest = rest.replace(/\.(mp4|mov|m4v|webm|mkv|avi)$/i, ".jpg");
      if (!/\.jpg$/i.test(rest)) rest += ".jpg";
      return parts[0] + "/video/upload/so_2,f_jpg/w_1200,h_630,c_fill,g_auto,q_auto:good/" + rest;
    }
    if (poster) return /^https?:/i.test(poster) ? poster : SITE + String(poster).replace(/^\/+/, "");
    return SITE + "assets/og-cover.jpg";
  }

  function rel(p) {
    if (!p) return "";
    return /^https?:/i.test(p) ? p : "../../" + String(p).replace(/^\/+/, "");
  }

  function catLabel(c, key, en) {
    var cats = (c && c.work && c.work.categories) || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i] && cats[i].key === key) return (en ? (cats[i].labelEn || cats[i].label) : cats[i].label) || "";
    }
    return "";
  }

  function sharePageHTML(it, c) {
    var b = (c && c.brand) || {};
    var name = b.name || "محمود يوسف", nameEn = b.nameEn || "Mahmoud Yousaf";
    var logo = rel(b.logo || "assets/logo-mark.png");
    var tAr = String(it.title || "").trim() || "شغل";
    var tEn = String(it.titleEn || "").trim() || tAr;
    var tagAr = catLabel(c, it.tag, false), tagEn = catLabel(c, it.tag, true) || tagAr;
    var dur = String(it.duration || "").trim();
    var url = pageUrl(it.id);
    var img = ogImage(it.src, it.poster);
    var metaAr = [tagAr, dur].filter(Boolean).join(" · ");
    var metaEn = [tagEn, dur].filter(Boolean).join(" · ");
    var descAr = (metaAr ? metaAr + " — " : "") + name + " · مونتير فيديو";
    var descEn = (metaEn ? metaEn + " — " : "") + nameEn + " · Video editor";
    var wa = String((c && c.contact && c.contact.whatsapp) || "201157364892").replace(/[^0-9]/g, "");
    var waHref = "https://wa.me/" + wa + "?text=" + encodeURIComponent("شفت الفيديو «" + tAr + "» على البورتفوليو وحابب أتكلم عن شغل.");
    var poster = it.poster ? ' poster="' + esc(rel(it.poster)) + '"' : "";
    var ana = String(((c || {}).analytics || {}).goatcounter || "").trim();
    var anaTag = /^https:\/\/[A-Za-z0-9-]+\.goatcounter\.com\/count\/?$/.test(ana)
      ? '<script async src="https://gc.zgo.at/count.js" data-goatcounter="' + esc(ana) + '"></' + 'script>'
      : "";
    var revHref = "https://wa.me/" + wa + "?text=" + encodeURIComponent("عايز تعديل على «" + tAr + "» — الفيديو اللي استلمته.");
    var h = [
      '<!DOCTYPE html>',
      '<html lang="ar" dir="rtl" data-lang="ar">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
      '<meta name="theme-color" content="#050506">',
      '<title>' + esc(tAr + " — " + name) + '</title>',
      '<meta name="description" content="' + esc(descAr) + '">',
      '<link rel="canonical" href="' + esc(url) + '">',
      '<meta property="og:type" content="video.other">',
      '<meta property="og:site_name" content="' + esc(name) + '">',
      '<meta property="og:title" content="' + esc(tAr) + '">',
      '<meta property="og:description" content="' + esc(descAr) + '">',
      '<meta property="og:url" content="' + esc(url) + '">',
      '<meta property="og:image" content="' + esc(img) + '">',
      '<meta property="og:image:secure_url" content="' + esc(img) + '">',
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta property="og:image:alt" content="' + esc(tAr) + '">',
      '<meta property="og:locale" content="ar_EG">',
      '<meta property="og:locale:alternate" content="en_US">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:title" content="' + esc(tAr) + '">',
      '<meta name="twitter:description" content="' + esc(descAr) + '">',
      '<meta name="twitter:image" content="' + esc(img) + '">',
      '<link rel="icon" type="image/png" href="../../assets/logo-64.png">',
      '<link rel="stylesheet" href="../../assets/site.css?v=' + ASSET_V + '">',
      anaTag,
      '</head>',
      '<body>',
      '<div class="shp-top">',
      '  <a class="shp-brand" href="../../index.html"><img src="' + esc(logo) + '" alt=""><span class="i-ar">' + esc(name) + '</span><span class="i-en">' + esc(nameEn) + '</span></a>',
      '  <button class="btn s" id="lb" type="button" style="padding:9px 14px;font-size:12px">English</button>',
      '</div>',
      '<main class="shp">',
      '  <div class="shp-vid"><video controls playsinline preload="metadata"' + poster + ' src="' + esc(playSrc(it.src)) + '"></video></div>',
      '  <h1 class="shp-h"><span class="i-ar">' + esc(tAr) + '</span><span class="i-en">' + esc(tEn) + '</span></h1>',
      '  <p class="shp-meta"><span class="i-ar">' + esc(metaAr) + '</span><span class="i-en">' + esc(metaEn) + '</span></p>',
      '  <div class="shp-cta">',
      '    <a class="btn p" href="' + esc(waHref) + '"><span class="i-ar">كلّمه على واتساب</span><span class="i-en">Message on WhatsApp</span></a>',
      '    <a class="btn s" href="../../index.html#work"><span class="i-ar">شوف كل الشغل</span><span class="i-en">See all the work</span></a>',
      '  </div>',
      '  <div class="shp-rev">',
      '    <a class="btn s" href="' + esc(revHref) + '"><span class="i-ar">اطلب تعديل على «' + esc(tAr) + '»</span><span class="i-en">Ask for a change on «' + esc(tEn) + '»</span></a>',
      '  </div>',
      '</main>',
            '<script>(function(){var h=document.documentElement,b=document.getElementById("lb");function set(l){h.setAttribute("data-lang",l);h.setAttribute("lang",l==="ar"?"ar":"en");h.setAttribute("dir",l==="ar"?"rtl":"ltr");b.textContent=l==="ar"?"English":"عربي";try{localStorage.setItem("portfolio_lang",l);}catch(e){}}var s="ar";try{s=localStorage.getItem("portfolio_lang")==="en"?"en":"ar";}catch(e){}set(s);b.addEventListener("click",function(){set(h.getAttribute("data-lang")==="ar"?"en":"ar");});})();</' + 'script>',
      '</body>',
      '</html>'
    ];
    return h.filter(function (x) { return x !== ""; }).join("\n");
  }

  /* one commit per file on one branch: GitHub's contents API answers 409 when
     two writes race, so the pages are written one after another */
  function runSeq(tasks) {
    return tasks.reduce(function (p, t) { return p.then(function () { return t(); }); }, Promise.resolve());
  }

  function putSharePage(path, html, msg) {
    return ghGetText(path).then(function (cur) {
      if (cur && cur.text === html) return null;
      return ghPutText(path, html, msg, cur && cur.sha).catch(function (e) {
        if (!/409/.test(String(e && e.message))) throw e;
        return ghGetText(path).then(function (again) {
          if (again && again.text === html) return null;
          return ghPutText(path, html, msg, again && again.sha);
        });
      });
    });
  }

  /* the sitemap lists what is actually published: the three pages plus one
     URL per piece, so a new piece is in it the moment he saves */
  function buildSitemap(c) {
    var base = "https://mahmodyousaf29-stack.github.io/";
    var lastmod = String(((c && c.meta) || {}).updated || "").slice(0, 10) || new Date().toISOString().slice(0, 10);
    var items = ((c && c.work && c.work.items) || []).filter(function (w) { return w && w.src && safeId(w.id); });
    var urls = [
      { loc: base, p: "1.0", cf: "weekly" },
      { loc: base + "about.html", p: "0.8", cf: "monthly" },
      { loc: base + "privacy.html", p: "0.3", cf: "yearly" }
    ];
    items.forEach(function (it) { urls.push({ loc: base + "w/" + safeId(it.id) + "/", p: "0.6", cf: "monthly" }); });
    var out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    urls.forEach(function (u) {
      out += "  <url><loc>" + u.loc + "</loc><lastmod>" + lastmod + "</lastmod><changefreq>" + u.cf + "</changefreq><priority>" + u.p + "</priority></url>\n";
    });
    return out + "</urlset>\n";
  }

  /* keeps w/<id>/index.html in step with the work list: writes what changed,
     and removes the page of a piece he deleted */
  function syncSharePages(c) {
    var items = ((c.work || {}).items || []).filter(function (w) { return w && w.src && safeId(w.id); });
    return ghListDir("w").then(function (entries) {
      var dirs = {};
      (entries || []).forEach(function (e) {
        if (e && e.type === "dir" && /^w\/[A-Za-z0-9_-]+$/.test(e.path)) dirs[e.path] = 1;
      });
      var want = {}, tasks = [];
      items.forEach(function (it) {
        var dir = "w/" + safeId(it.id), path = dir + "/index.html";
        want[dir] = 1;
        var html = sharePageHTML(it, c);
        tasks.push(function () { return putSharePage(path, html, "Share page: " + safeId(it.id)); });
      });
      Object.keys(dirs).forEach(function (dir) {
        if (want[dir]) return;
        tasks.push(function () {
          return ghListDir(dir).then(function (fs) {
            return runSeq((fs || []).map(function (f) {
              return function () { return ghDelFile(f.path, f.sha, "Remove share page: " + dir); };
            }));
          });
        });
      });
      return runSeq(tasks).then(function () {
        return putSharePage("sitemap.xml", buildSitemap(c), "Sitemap: the published pages");
      });
    });
  }

  /* ---------- media upload ---------- */
  function mb(b) { return (b / 1048576).toFixed(1); }

  /* Rough upload time: GitHub takes base64, so ~1.37x the file goes over the wire.
     Phones report the downlink, not the uplink, so assume upload is a fraction of it. */
  function uploadRange(bytes) {
    var c = navigator.connection || {};
    var up = 2;                                  /* Mbps, cautious default */
    var t = c.effectiveType;
    if (t === "slow-2g") up = 0.15;
    else if (t === "2g") up = 0.3;
    else if (t === "3g") up = 0.9;
    else if (t === "4g") up = 2.5;
    if (typeof c.downlink === "number" && c.downlink > 0) up = Math.min(c.downlink, 30) * 0.45;
    var secs = (bytes * 1.37 * 8) / (up * 1e6);  /* base64 + overhead */
    var lo = Math.max(1, Math.round(secs / 120));
    var hi = Math.max(lo + 1, Math.round(secs / 30));
    return lo + " لـ " + hi;
  }

  function pickFile(accept, maxBytes) {
    return new Promise(function (resolve) {
      var inp = document.createElement("input");
      inp.type = "file"; inp.accept = accept || "video/*";
      inp.onchange = function () {
        var f = inp.files && inp.files[0];
        if (!f) return resolve(null);
        if (f.size > maxBytes) {
          alert("الملف ده " + mb(f.size) + " ميجا، والحد الأقصى " + mb(maxBytes) + " ميجا.\n" +
            "صدّر الريل بجودة أقل شوية أو قصّره، وبعد كده ارفعه.");
          return resolve(null);
        }
        resolve(f);
      };
      inp.click();
    });
  }

  /* ---------- Cloudinary (his own work videos) ---------- */
  function cloudUpload(file, onProgress) {
    return new Promise(function (resolve, reject) {
      var fd = new FormData();
      fd.append("upload_preset", PRESET_WORK);
      fd.append("folder", "portfolio-work");
      fd.append("file", file);
      var xhr = new XMLHttpRequest();
      xhr.open("POST", CLOUD_VIDEO);
      xhr.upload.onprogress = function (e) { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      xhr.onload = function () {
        var j = null;
        try { j = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status < 300 && j && j.secure_url) return resolve(j);
        var m = (j && j.error && j.error.message) || ("الرفع اترفض (" + xhr.status + ")");
        reject(new Error(m));
      };
      xhr.onerror = function () { reject(new Error("الشبكة قطعت — جرب تاني")); };
      xhr.send(fd);
    });
  }

  /* A frame out of the video itself, so the tile gets a real poster instead of
     the empty plate. Returns null when the browser can't decode the file. */
  function posterFromVideo(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var v = document.createElement("video");
      var done = false;
      function end(blob) {
        if (done) return;
        done = true;
        try { URL.revokeObjectURL(url); } catch (e) {}
        try { v.removeAttribute("src"); } catch (e) {}
        resolve(blob || null);
      }
      var timer = setTimeout(function () { end(null); }, 20000);
      v.muted = true; v.playsInline = true; v.preload = "metadata";
      v.onloadedmetadata = function () {
        var t = Math.min(Math.max((v.duration || 2) * 0.2, 0.4), 3);
        try { v.currentTime = t; } catch (e) { clearTimeout(timer); end(null); }
      };
      v.onseeked = function () {
        try {
          var w = v.videoWidth || 720, h = v.videoHeight || 1280;
          var scale = Math.min(1, 720 / Math.max(w, h));
          var cv = document.createElement("canvas");
          cv.width = Math.max(1, Math.round(w * scale));
          cv.height = Math.max(1, Math.round(h * scale));
          cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
          cv.toBlob(function (b) { clearTimeout(timer); end(b); }, "image/jpeg", 0.82);
        } catch (e) { clearTimeout(timer); end(null); }
      };
      v.onerror = function () { clearTimeout(timer); end(null); };
      v.src = url;
    });
  }

  function fmtDur(sec) {
    var s = Math.round(Number(sec) || 0);
    if (!s) return "";
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  /* Upload one work video to Cloudinary, grab a poster frame from it and put
     that small image in the repo. Resolves {src, poster, duration}. */
  function uploadWorkVideo(file, onProgress) {
    var posterP = posterFromVideo(file).catch(function () { return null; });
    return cloudUpload(file, onProgress).then(function (res) {
      var out = { src: res.secure_url, poster: "", duration: fmtDur(res.duration) };
      return posterP.then(function (pb) {
        if (!pb) return out;
        var pname = "assets/poster-" + Date.now().toString(36) + ".jpg";
        return ghPutFile(pname, pb, "Media " + pname, null).then(function () {
          out.poster = pname; return out;
        }).catch(function () { return out; });
      });
    });
  }

  function baseTitle(f) {
    return String(f.name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "شغل جديد";
  }

  function uploadFor(path, kind, btn) {
    var isVid = kind === "video";
    var isWorkVideo = isVid && /^work\.items\.\d+\.src$/.test(path);
    var old = btn.textContent;
    pickFile(isVid ? "video/*" : "image/*", isVid ? (isWorkVideo ? MAX_CLOUD : MAX_VIDEO) : MAX_IMG).then(function (f) {
      if (!f) return;
      if (f.size > 5 * 1048576) {
        var go = confirm("الحجم " + mb(f.size) + " ميجا. الرفع ممكن ياخد من " + uploadRange(f.size) + " دقيقة.\n" +
          "سيب الصفحة مفتوحة لحد ما يخلص. نكمل؟");
        if (!go) return;
      }
      if (isWorkVideo) {
        var idx = +path.split(".")[2];
        btn.disabled = true;
        btn.textContent = "بيرفع… 0%";
        uploadWorkVideo(f, function (p) { btn.textContent = "بيرفع… " + Math.round(p * 100) + "%"; })
          .then(function (r) {
            setPath(C, path, r.src);
            var it = C.work.items && C.work.items[idx];
            if (it) {
              if (!(it.title || "").trim()) it.title = baseTitle(f);
              if (!(it.duration || "").trim() && r.duration) it.duration = r.duration;
            }
            if (r.poster) setPath(C, "work.items." + idx + ".poster", r.poster);
            markDirty(true);
            btn.textContent = "تم ✓ — بيحفظ…";
            renderAll();
            save(true).then(function (ok) {
              btn.textContent = ok ? "تم ✓" : "دوس حفظ ونشر";
              setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2500);
            });
          })
          .catch(function (e) {
            btn.disabled = false; btn.textContent = old;
            alert("الرفع فشل: " + (e.message || "") + "\nالفيديو القديم لسه زي ما هو.");
          });
        return;
      }
      var dir = path.indexOf("work.items") === 0 ? "work" : "assets";
      var ext = (f.name.split(".").pop() || (isVid ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "");
      var name = dir + "/" + (isVid ? "v" : "i") + Date.now().toString(36) + "." + ext;
      btn.disabled = true;
      btn.textContent = "بيرفع… 0%";
      ghPutFile(name, f, "Media " + name, function (p) { btn.textContent = "بيرفع… " + Math.round(p * 100) + "%"; })
        .then(function () {
          setPath(C, path, name);
          if (/\.src$/.test(path) && path.indexOf("work.items") === 0) {
            var idx = +path.split(".")[2];
            var it = C.work.items && C.work.items[idx];
            if (it && !(it.title || "").trim()) {
              var base = String(f.name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
              it.title = base || "شغل جديد";
            }
          }
          markDirty(true);
          btn.textContent = "تم ✓";
          renderAll();
          setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 1200);
        })
        .catch(function (e) {
          btn.disabled = false; btn.textContent = old;
          var m = String(e.message || "");
          if (/not accessible|Resource not accessible/i.test(m) || /\b403\b/.test(m)) {
            alert("جيت هب رفض الرفع: " + MSG_READONLY + "\n\nالملف اللي اخترته لسه زي ما هو — مش محتاج تختاره من الأول.");
          } else if (/too large/i.test(m)) {
            alert("جيت هب رفض الملف لأنه كبير. أقصى حجم بيقبله " + mb(MAX_VIDEO) + " ميجا.");
          } else {
            alert("الرفع فشل: " + m + "\nجرب تاني، والملف مش محتاج تختاره من الأول.");
          }
        });
    });
  }

  /* ---------- field builders ---------- */
  function fld(path, label, opts) {
    opts = opts || {};
    var v = getPath(C, path);
    if (opts.type === "area") {
      var rows = opts.rows || 3;
      var ar = '<textarea data-path="' + path + '" rows="' + rows + '" dir="rtl" placeholder="عربي">' + esc(v) + "</textarea>";
      if (opts.noEn) return '<div class="fld"><label>' + esc(label) + '</label>' + ar + "</div>";
      var en = '<textarea data-path="' + path + 'En" rows="' + rows + '" dir="ltr" placeholder="English" style="margin-top:6px">' + esc(getPath(C, path + "En")) + "</textarea>";
      return '<div class="fld"><label>' + esc(label) + '</label>' + ar + en + "</div>";
    }
    if (opts.type === "select") {
      return '<div class="fld"><label>' + esc(label) + '</label><select data-path="' + path + '">' +
        (opts.options || []).map(function (o) {
          var val = typeof o === "string" ? o : o.key, lab = typeof o === "string" ? o : o.label;
          return '<option value="' + esc(val) + '"' + (val === v ? " selected" : "") + ">" + esc(lab) + "</option>";
        }).join("") + "</select></div>";
    }
    var arInput = '<input data-path="' + path + '" value="' + esc(v) + '"' +
      (opts.dir ? ' dir="' + opts.dir + '"' : ' dir="rtl"') + ' placeholder="' + esc(opts.ph || "عربي") + '">';
    if (opts.noEn) return '<div class="fld"><label>' + esc(label) + '</label>' + arInput + "</div>";
    var enVal = getPath(C, path + "En");
    var enInput = '<input data-path="' + path + 'En" value="' + esc(enVal) + '" dir="ltr" placeholder="' + esc(opts.phEn || "English") + '" style="margin-top:6px">';
    return '<div class="fld"><label>' + esc(label) + '</label>' + arInput + enInput + "</div>";
  }

  function mediaRow(path, kind, label) {
    var v = getPath(C, path);
    var isVid = kind === "video";
    return '<div class="thumbrow">' +
      (v ? (isVid
        ? '<div class="ph" style="display:flex;align-items:center;justify-content:center;font-size:10px;color:#8f96a1">فيديو</div>'
        : '<img src="' + esc(v) + '?t=' + Date.now() + '" alt="">')
        : '<div class="ph"></div>') +
      '<div style="flex:1;min-width:0"><div style="font-size:11.5px;color:#8f96a1;word-break:break-all">' + esc(v || "مفيش ملف") + "</div>" +
      '<button class="btn ghost xs" type="button" data-act="upload" data-path="' + path + '" data-kind="' + kind + '" style="margin-top:6px">' + esc(label) + "</button></div></div>";
  }

  function strList(path, label, ph, noEn) {
    var arr = getPath(C, path) || [];
    var ar = arr.map(function (v, i) {
        return '<div style="display:flex;gap:6px;margin-bottom:6px">' +
          '<input data-path="' + path + "." + i + '" value="' + esc(v) + '" placeholder="' + esc(ph || "") + '" dir="rtl">' +
          '<button class="btn danger xs" type="button" data-act="delstr" data-path="' + path + '" data-i="' + i + '">✕</button></div>';
      }).join("") +
      '<button class="btn ghost xs" type="button" data-act="addstr" data-path="' + path + '">+ أضف (عربي)</button>';
    if (noEn) return '<div class="fld"><label>' + esc(label) + '</label>' + ar + "</div>";
    var enArr = getPath(C, path + "En") || [];
    var en = enArr.map(function (v, i) {
        return '<div style="display:flex;gap:6px;margin-bottom:6px">' +
          '<input data-path="' + path + 'En.' + i + '" value="' + esc(v) + '" placeholder="English" dir="ltr">' +
          '<button class="btn danger xs" type="button" data-act="delstr" data-path="' + path + 'En" data-i="' + i + '">✕</button></div>';
      }).join("") +
      '<button class="btn ghost xs" type="button" data-act="addstr" data-path="' + path + 'En">+ أضف (English)</button>';
    return '<div class="fld"><label>' + esc(label) + '</label>' + ar +
      '<div style="font-size:11px;color:#8f96a1;margin:8px 0 6px">English</div>' + en + "</div>";
  }

  /* ---------- panels ---------- */
  function panel(id, title, bodyHTML, open) {
    return '<details class="panel" ' + (open ? "open" : "") + '><summary>' + esc(title) + '</summary><div class="body" id="' + id + '">' + bodyHTML + "</div></details>";
  }

  function renderAll() {
    if (!C) return;
    /* keep his place: saving re-renders, and rebuilding the panels must not
       collapse them, throw away the caret or jump the page */
    var openIds = {};
    Array.prototype.forEach.call(document.querySelectorAll("details.panel"), function (d) {
      var ob = d.querySelector(".body");
      if (d.open && ob) openIds[ob.id] = true;
    });
    var ae = document.activeElement;
    var focusPath = ae && ae.getAttribute ? ae.getAttribute("data-path") : null;
    var selA = null, selB = null;
    if (focusPath) { try { selA = ae.selectionStart; selB = ae.selectionEnd; } catch (e) {} }
    var keepY = window.pageYOffset || 0;
    var cats = (C.work && C.work.categories) || [];
    var items = (C.work && C.work.items) || [];

    var html = "";

    html += panel("pBrand", "الهوية والشعار",
      fld("brand.name", "الاسم") + fld("brand.tagline", "الوصف تحت الاسم") +
      mediaRow("brand.logo", "image", "استبدل اللوجو"));

    html += panel("pHero", "الصفحة الرئيسية (الهيرو)",
      fld("hero.kicker", "السطر الصغير فوق") +
      fld("hero.wordmark", "الاسم فوق العنوان (بالحروف اللاتينية)", { noEn: true, dir: "ltr", ph: "Mahmoud Yousaf" }) +
      fld("hero.title", "العنوان الكبير (سطر جديد = سطر جديد على الموقع)", { type: "area", rows: 2 }) +
      fld("hero.text", "الوصف", { type: "area" }) +
      mediaRow("hero.image", "image", "استبدل صورة الهيرو") +
      mediaRow("hero.video", "video", "ريل الهيرو (بعد)") +
      mediaRow("hero.poster", "image", "صورة الريل (بعد)") +
      mediaRow("hero.before", "video", "فيديو قبل (الخام)") +
      mediaRow("hero.beforePoster", "image", "صورة قبل") +
      '<div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      fld("hero.cta1.label", "الزرار الأول — النص") + fld("hero.cta1.href", "الزرار الأول — اللينك", { noEn: true }) +
      fld("hero.cta2.label", "الزرار التاني — النص") + fld("hero.cta2.href", "الزرار التاني — اللينك", { noEn: true }) +
      "</div>");

    var sections = (cats.length ? cats : [{ key: "reels", label: "ريلز وإعلانات وسوشيال" }, { key: "motion", label: "موشن جرافيك" }]);

    function workItemHTML(w) {
      var i = items.indexOf(w);
      var other = sections.filter(function (x) { return x.key !== w.tag; })[0] || sections[0];
      return '<div class="item" data-i="' + i + '"><div class="hd">' +
        (w.poster ? '<img src="' + esc(w.poster) + '?t=' + Date.now() + '" alt="">' : "") +
        "<b>" + esc(w.title || "بدون اسم") + "</b>" +
        '<button class="dragh" type="button" data-drag="1" data-i="' + i + '" aria-label="اسحب للترتيب">⠿ اسحب</button>' +
        '<button class="btn danger xs" type="button" data-act="delwork" data-i="' + i + '">حذف</button></div>' +
        fld("work.items." + i + ".title", "اسم الشغل") +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        fld("work.items." + i + ".client", "العميل") +
        fld("work.items." + i + ".duration", "المدة (مثلاً 0:45)", { noEn: true }) + "</div>" +
        mediaRow("work.items." + i + ".src", "video", "استبدل الفيديو") +
        mediaRow("work.items." + i + ".poster", "image", "استبدل الصورة") +
        (w.src ? '<button class="btn ghost xs" type="button" data-act="sharelink" data-i="' + i + '" style="margin:0 0 8px">لينك الشغل ده — للمشاركة</button>' : "") +
        '<button class="btn ghost xs" type="button" data-act="movesec" data-i="' + i + '" data-to="' + esc(other.key) + '">↔ انقل للقسم: ' + esc(other.label) + '</button>' +
        "</div>";
    }

    var workSectionsHTML = sections.map(function (sec) {
      var mine = items.filter(function (w) { return (w.tag || "") === sec.key; });
      if (sec === sections[0]) {
        var known = sections.map(function (x) { return x.key; });
        mine = mine.concat(items.filter(function (w) { return known.indexOf(w.tag || "") < 0; }));
      }
      return '<div class="wblock">' +
        '<div class="wblock-hd"><b>' + esc(sec.label) + '</b><span>' + mine.length + ' فيديو</span></div>' +
        '<button class="btn gold" type="button" data-act="newwork" data-tag="' + esc(sec.key) + '" style="width:100%;margin-bottom:10px">ارفع فيديو هنا</button>' +
        (mine.length ? mine.map(workItemHTML).join("") : '<p class="mini" style="font-size:11.5px;color:#8f96a1;margin:0 0 6px">مفيش فيديوهات في القسم ده لسه.</p>') +
        '</div>';
    }).join("");

    html += panel("pWork", "الشغل",
      '<p class="mini" style="font-size:11.5px;color:#8f96a1;margin:0 0 12px;line-height:1.8">' +
      'الترتيب بقى بالسحب بدل الأسهم: دوس على ⠿ واسحب الفيديو فوق أو تحت. ' +
      'السحب جوّه القسم الواحد بس، فمش هينقل فيديو لقسم تاني بالغلط.</p>' +
      fld("work.title", "عنوان القسم") + fld("work.sub", "الوصف تحت العنوان") +
      workSectionsHTML +
      fld("work.showreel.label", "زرار تحميل الشوريل — النص") +
      mediaRow("work.showreel.file", "video", "استبدل ملف الشوريل"));

    /* the uploads a client sends from the brief form land in his own Cloudinary
       account; the console has no link that pre-filters by tag, so the button
       opens the media library and names the tag to search for */
    html += panel("pUploads", "فيديوهات العملاء",
      '<p class="mini" style="font-size:12px;color:#8f96a1;margin:0 0 12px;line-height:1.9">' +
      'كل فيديو بيرفعه عميل من الفورم بيتحفظ في فولدر ' +
      '<b style="color:#d8c08a">client-uploads</b> جوه حسابك في Cloudinary. ' +
      'دوس الزرار يفتح مكتبتك في تاب جديد، والفولدر هناك في القايمة على الشمال — ' +
      'دوسة واحدة عليه وتلاقي رفعات العملاء كلها.</p>' +
      '<a class="btn gold" href="' + CLOUD_LIB + '" target="_blank" rel="noopener" ' +
      'style="width:100%;text-decoration:none">افتح فيديوهات العملاء على Cloudinary</a>' +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:10px 0 0;line-height:1.8">' +
      'Client uploads are saved in the <b style="color:#d8c08a">client-uploads</b> folder of your Cloudinary account. ' +
      'The button opens your media library in a new tab — the folder is in the left panel, one click away.</p>');

    var svcHTML = (C.services.items || []).map(function (s, i) {
      return '<div class="item">' + fld("services.items." + i + ".title", "الخدمة") +
        fld("services.items." + i + ".text", "الوصف", { type: "area", rows: 2 }) +
        '<button class="btn danger xs" type="button" data-act="delsvc" data-i="' + i + '">حذف الخدمة</button></div>';
    }).join("");
    html += panel("pSvc", "الخدمات",
      fld("services.title", "عنوان القسم") + svcHTML +
      '<button class="btn ghost xs" type="button" data-act="addsvc">+ خدمة</button>');

    html += panel("pClients", "العملاء",
      fld("clients.title", "عنوان القسم") + fld("clients.note", "الملاحظة تحت") +
      strList("clients.items", "أسماء العملاء", "مثلاً: اسم العميل", true));

    var parasHTML = (C.about.paras || []).map(function (p, i) {
      var pe = (C.about.parasEn || [])[i] || "";
      return '<div style="margin-bottom:10px">' +
        '<div style="display:flex;gap:6px;margin-bottom:4px">' +
        '<textarea data-path="about.paras.' + i + '" rows="3" dir="rtl" placeholder="عربي" style="flex:1">' + esc(p) + "</textarea>" +
        '<button class="btn danger xs" type="button" data-act="delpara" data-i="' + i + '">✕</button></div>' +
        '<textarea data-path="about.parasEn.' + i + '" rows="3" dir="ltr" placeholder="English" style="flex:1;width:100%">' + esc(pe) + "</textarea></div>";
    }).join("");
    var factsHTML = (C.about.facts || []).map(function (f, i) {
      return '<div style="margin-bottom:10px">' +
        '<div style="display:grid;grid-template-columns:1fr 1.6fr 32px;gap:6px;margin-bottom:4px">' +
        '<input data-path="about.facts.' + i + '.k" value="' + esc(f.k) + '" placeholder="العنوان" dir="rtl">' +
        '<input data-path="about.facts.' + i + '.v" value="' + esc(f.v) + '" placeholder="التفاصيل" dir="rtl">' +
        '<button class="btn danger xs" type="button" data-act="delfact" data-i="' + i + '">✕</button></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1.6fr 32px;gap:6px">' +
        '<input data-path="about.facts.' + i + '.kEn" value="' + esc(f.kEn || "") + '" placeholder="Title" dir="ltr">' +
        '<input data-path="about.facts.' + i + '.vEn" value="' + esc(f.vEn || "") + '" placeholder="Details" dir="ltr">' +
        '<span></span></div></div>';
    }).join("");
    html += panel("pAbout", "صفحة عني",
      fld("about.title", "العنوان") +
      mediaRow("about.photo", "image", "صورة شخصية (اختياري)") +
      '<div class="fld"><label>النص</label>' + parasHTML +
      '<button class="btn ghost xs" type="button" data-act="addpara">+ فقرة</button></div>' +
      '<div class="fld"><label>معلومات سريعة</label>' + factsHTML +
      '<button class="btn ghost xs" type="button" data-act="addfact">+ معلومة</button></div>');

    var stepHTML = ((C.process && C.process.steps) || []).map(function (st, i) {
      return '<div class="item"><b style="font-size:12px;color:#d8c08a">خطوة ' + (i + 1) + "</b>" +
        fld("process.steps." + i + ".t", "اسم الخطوة") +
        fld("process.steps." + i + ".d", "وصف الخطوة", { type: "area", rows: 2 }) + "</div>";
    }).join("");
    html += panel("pProcess", "طريقة الشغل (الخطوات)",
      fld("process.title", "عنوان القسم") + fld("process.sub", "الوصف تحت العنوان") + stepHTML +
      fld("process.delivery", "مدة التسليم", { ph: "مثلاً: التسليم في ٣ أيام عمل", phEn: "e.g. delivered in 3 working days" }) +
      fld("process.revisions", "التعديلات", { ph: "مثلاً: جولتين تعديل", phEn: "e.g. two rounds of revisions" }) +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:6px 0 0">لو سيبتهم فاضيين، الشرطين دول مش هيظهروا على الموقع.</p>');

    var faqHTML = ((C.faq && C.faq.items) || []).map(function (it, i) {
      return '<div class="item">' + fld("faq.items." + i + ".q", "السؤال") +
        fld("faq.items." + i + ".a", "الجواب", { type: "area", rows: 2 }) +
        '<button class="btn danger xs" type="button" data-act="delfaq" data-i="' + i + '">حذف السؤال</button></div>';
    }).join("");
    html += panel("pFaq", "الأسئلة الشائعة",
      fld("faq.title", "عنوان القسم") + fld("faq.sub", "الوصف تحت العنوان") + faqHTML +
      '<button class="btn ghost xs" type="button" data-act="addfaq">+ سؤال</button>' +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:10px 0 0;line-height:1.8">' +
      'لو سيبت السؤال أو الجواب فاضي، السطر مش هيظهر على الموقع خالص.</p>');

    html += panel("pBrief", "البريف (٥ أسئلة)",
      fld("brief.title", "عنوان البريف") + fld("brief.sub", "الوصف تحت العنوان") +
      strList("brief.types", "أنواع الفيديو (اختيارات)") +
      strList("brief.platforms", "المنصات (اختيارات)") +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:-2px 0 10px">الأيقونة بتتحدد من اسم المنصة لوحدها: انستجرام، فيسبوك، تيك توك، سناب شات، يوتيوب، لينكد إن.</p>' +
      fld("brief.deliveryLabel", "سؤال التسليم") +
      strList("brief.deliveryOptions", "اختيارات التسليم") +
      fld("brief.deliveryCustom", "نص الخيار الحر تحت الاختيارات") +
      fld("brief.note", "الملحوظة الكبيرة فوق الزرار", { type: "area", rows: 2 }) +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:8px 0 4px">أسماء خانات ملفات المشروع (تظهر للعميل في البريف)</p>' +
      fld("brief.labels.video", "اسم خانة الفيديو") +
      fld("brief.labels.logo", "اسم خانة اللوجو") +
      fld("brief.labels.brand", "اسم خانة هوية البراند") +
      fld("brief.labels.srt", "اسم خانة ملف الترجمة") +
      fld("brief.labels.styleClip", "اسم خانة الكليب المرجعي") +
      fld("brief.send", "نص زرار الإرسال") +
      fld("brief.emailEndpoint", "لينك وصول البريف على الإيميل", { noEn: true, dir: "ltr", ph: "https://formspree.io/f/xxxxxxxx" }) +
      '<p class="mini" style="font-size:11px;color:#8f96a1;margin:-2px 0 10px;line-height:1.9">' +
      'البريف بيوصل على واتساب على طول. لو حطيت هنا لينك استقبال نماذج (Formspree) بيوصل نسخة على إيميلك كمان، حتى لو العميل قفل واتساب من غير ما يبعت. اللينك مش سر — بيستقبل بس. سيبه فاضي والبريف هيفضل على واتساب لوحده.' +
      '<br><a class="inline" href="https://formspree.io/register" target="_blank" rel="noopener">افتح صفحة التسجيل</a></p>');

    html += panel("pContact", "التواصل",
      fld("contact.title", "العنوان") + fld("contact.text", "النص", { type: "area", rows: 2 }) +
      fld("contact.whatsapp", "رقم الواتساب (بكود الدولة بدون +)", { dir: "ltr", noEn: true }) +
      fld("contact.waMessage", "الرسالة الجاهزة اللي بتفتح في واتساب", { type: "area", rows: 2 }) +
      fld("contact.formNote", "الملاحظة تحت الفورم", { type: "area", rows: 2 }));

    var gcUrl = String(getPath(C, "analytics.goatcounter") || "").trim();
    var gcDash = String(getPath(C, "analytics.dashboard") || "").trim();
    html += panel("pStats", "عدّاد الزيارات",
      '<p class="mini" style="font-size:11.5px;color:#8f96a1;margin:0 0 12px;line-height:1.9">' +
      'العدّاد بيحسب كل صفحة بتتفتح على الموقع، ويعرف البلد والمصدر (فيسبوك، جوجل، لينك مباشر). ' +
      'مفيش كوكيز ولا بيانات شخصية، فالزائر مش بيتعرّف. الأرقام أقل من الحقيقة لو الزائر عنده مانع إعلانات.</p>' +
      fld("analytics.goatcounter", "لينك العدّاد من GoatCounter", { noEn: true, dir: "ltr", ph: "https://NAME.goatcounter.com/count" }) +
      fld("analytics.dashboard", "لينك صفحة الأرقام", { noEn: true, dir: "ltr", ph: "https://NAME.goatcounter.com" }) +
      (gcDash
        ? '<a class="btn gold" href="' + esc(gcDash) + '" target="_blank" rel="noopener" style="width:100%;text-decoration:none;margin-top:4px">افتح أرقام الموقع</a>'
        : '<p class="mini" style="font-size:11.5px;color:#8f96a1;margin:6px 0 0;line-height:1.9">' +
          'العدّاد محتاج حساب مجاني على GoatCounter باسمك. اعمل حساب، وبعد كده الصق اللينكين فوق واحفظ — العداد بيشتغل على كل صفحات الموقع لوحده.' +
          '<br><a class="inline" href="https://www.goatcounter.com/signup" target="_blank" rel="noopener">افتح صفحة التسجيل</a></p>') +
      (gcUrl ? "" : ""));

    $("panels").innerHTML = html;
    $("panels").style.display = "block";
    $("savebar").style.display = "block";
    var bl = $("brandLogo"); if (bl && C.brand && C.brand.logo) bl.src = C.brand.logo;
    Array.prototype.forEach.call(document.querySelectorAll("details.panel"), function (d) {
      var ob = d.querySelector(".body");
      if (ob && openIds[ob.id]) d.open = true;
    });
    if (focusPath) {
      var fe = document.querySelector('[data-path="' + focusPath + '"]');
      if (fe && fe.focus) {
        fe.focus();
        try { if (selA != null && fe.setSelectionRange) fe.setSelectionRange(selA, selB); } catch (e) {}
      }
    }
    if (keepY) window.scrollTo(0, keepY);
  }

  /* ---------- events ---------- */
  document.addEventListener("input", function (e) {
    var p = e.target.getAttribute && e.target.getAttribute("data-path");
    if (!p) return;
    setPath(C, p, e.target.value);
    markDirty(true);
    if (p.indexOf("work.items") === 0 && /\.title$/.test(p)) {
      var i = +p.split(".")[2];
      var hd = document.querySelectorAll("#pWork .item .hd b")[i];
      if (hd) hd.textContent = e.target.value || "بدون اسم";
    }
  });

  /* A typed title (or client, or length) is written as soon as he leaves the
     field, so it never lives only in this page. */
  document.addEventListener("change", function (e) {
    var tp = e.target.getAttribute && e.target.getAttribute("data-path");
    if (!tp || !/^work\.items\.\d+\.(title|titleEn|client|clientEn|duration)$/.test(tp)) return;
    var ti = +tp.split(".")[2];
    var tw = C && C.work && C.work.items && C.work.items[ti];
    if (tw && tw.src) save(true);
  });

  document.addEventListener("change", function (e) {
    var ck = e.target.getAttribute && e.target.getAttribute("data-cat-key");
    if (!ck) return;
    var i = +ck, oldKey = e.target.getAttribute("data-old"), newKey = e.target.value.trim();
    if (!newKey || newKey === oldKey) return;
    setPath(C, "work.categories." + i + ".key", newKey);
    (C.work.items || []).forEach(function (w) { if (w.tag === oldKey) w.tag = newKey; });
    markDirty(true);
    renderAll();
  });

  /* ---------- drag to reorder (touch and mouse) ---------- */
  var dragFrom = null, dragOver = null;
  document.addEventListener("pointerdown", function (e) {
    var h = e.target.closest && e.target.closest("[data-drag]");
    if (!h) return;
    var item = h.closest(".item");
    if (!item || !C || !C.work || !C.work.items) return;
    var i = +item.getAttribute("data-i");
    var it = C.work.items[i];
    if (!it) return;
    dragFrom = { i: i, tag: it.tag || "", el: item };
    dragOver = null;
    item.classList.add("dragging");
    try { h.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  }, { passive: false });

  document.addEventListener("pointermove", function (e) {
    if (!dragFrom) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var over = el && el.closest ? el.closest("#pWork .item") : null;
    if (!over) return;
    var j = +over.getAttribute("data-i");
    var items = C.work.items;
    if (!items[j] || (items[j].tag || "") !== dragFrom.tag) return;   /* never across sections */
    dragOver = j;
    Array.prototype.forEach.call(document.querySelectorAll("#pWork .item"), function (n) {
      n.classList.toggle("drop", n === over);
    });
  });

  document.addEventListener("pointerup", function () {
    if (!dragFrom) return;
    var from = dragFrom.i, to = dragOver, tag = dragFrom.tag;
    if (dragFrom.el) dragFrom.el.classList.remove("dragging");
    Array.prototype.forEach.call(document.querySelectorAll("#pWork .item"), function (n) { n.classList.remove("drop"); });
    dragFrom = null; dragOver = null;
    if (to == null || to === from) return;
    var items = C.work.items;
    if (!items[to] || (items[to].tag || "") !== tag) return;
    var moved = items.splice(from, 1)[0];
    items.splice(to, 0, moved);
    markDirty(true);
    renderAll();
    note("الترتيب اتغير — دوس حفظ ونشر");
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var act = b.getAttribute("data-act");
    var i = b.getAttribute("data-i") != null ? +b.getAttribute("data-i") : null;
    var path = b.getAttribute("data-path");

    if (act === "upload") { uploadFor(path, b.getAttribute("data-kind"), b); return; }

    if (act === "sharelink") {
      var sw = C.work.items[i];
      if (!sw) return;
      var su = pageUrl(sw.id), old = b.textContent;
      copyText(su).then(function () {
        b.textContent = "اتنسخ ✓ — ابعته للعميل";
        note("لينك الشغل ده: " + su);
      }, function () {
        b.textContent = su;
        note("اللينك: " + su);
      });
      setTimeout(function () { b.textContent = old; }, 2600);
      return;
    }

    if (act === "addstr") { var arr = getPath(C, path) || []; arr.push(""); setPath(C, path, arr); markDirty(true); renderAll(); return; }
    if (act === "delstr") { var a2 = getPath(C, path) || []; a2.splice(i, 1); setPath(C, path, a2); markDirty(true); renderAll(); return; }

    if (act === "addcat") { C.work.categories = C.work.categories || []; C.work.categories.push({ key: "تصنيف" + (C.work.categories.length + 1), label: "تصنيف جديد" }); markDirty(true); renderAll(); return; }
    if (act === "delcat") { C.work.categories.splice(i, 1); markDirty(true); renderAll(); return; }

    if (act === "movesec") {
      var to = b.getAttribute("data-to");
      if (C.work.items && C.work.items[i] && to) { C.work.items[i].tag = to; markDirty(true); renderAll(); }
      return;
    }
    if (act === "newwork") {
      var ntag = b.getAttribute("data-tag") || ((C.work.categories || [])[0] || {}).key || "reels";
      var oldTxt = b.textContent;
      pickFile("video/*", MAX_CLOUD).then(function (f) {
        if (!f) return;                       /* cancelled: no item is created */
        if (f.size > 5 * 1048576) {
          var go = confirm("الحجم " + mb(f.size) + " ميجا. الرفع ممكن ياخد من " + uploadRange(f.size) + " دقيقة.\nنكمل؟");
          if (!go) return;
        }
        b.disabled = true;
        b.textContent = "بيرفع… 0%";
        uploadWorkVideo(f, function (p) { b.textContent = "بيرفع… " + Math.round(p * 100) + "%"; })
          .then(function (r) {
            C.work.items = C.work.items || [];
            C.work.items.unshift({ id: "w" + Date.now().toString(36), title: baseTitle(f), client: "", tag: ntag, src: r.src, poster: r.poster, duration: r.duration });
            markDirty(true);
            renderAll();
            b.textContent = "تم ✓ — بيحفظ على الموقع…";
            save(true).then(function (ok) {
              b.textContent = ok ? "تم ✓ — الفيديو بقى على الموقع" : "الفيديو اترفع — الحفظ التلقائي ما كملش، دوس حفظ ونشر";
              setTimeout(function () { b.disabled = false; b.textContent = oldTxt; }, 3000);
            });
          })
          .catch(function (e) {
            b.disabled = false; b.textContent = oldTxt;
            alert("الرفع فشل: " + (e.message || "") + "\nمفيش حاجة اتضافت للشغل.");
          });
      });
      return;
    }
    if (act === "addwork") {
      C.work.items = C.work.items || [];
      var tag = b.getAttribute("data-tag") || ((C.work.categories || [])[0] || {}).key || "reels";
      C.work.items.unshift({ id: "w" + Date.now().toString(36), title: "", client: "", tag: tag, src: "", poster: "", duration: "" });
      markDirty(true); renderAll();
      var first = document.querySelector('#pWork input[data-path="work.items.0.title"]');
      if (first) first.focus();
      return;
    }
    if (act === "delwork") {
      if (!confirm("تمسح \"" + (C.work.items[i].title || "الفيديو") + "\" من الموقع؟")) return;
      C.work.items.splice(i, 1); markDirty(true); renderAll(); return;
    }
    
    if (act === "addsvc") { C.services.items.push({ title: "خدمة جديدة", text: "" }); markDirty(true); renderAll(); return; }
    if (act === "delsvc") { C.services.items.splice(i, 1); markDirty(true); renderAll(); return; }
    if (act === "addpara") { C.about.paras.push(""); C.about.parasEn = C.about.parasEn || []; C.about.parasEn.push(""); markDirty(true); renderAll(); return; }
    if (act === "delpara") { C.about.paras.splice(i, 1); if (Array.isArray(C.about.parasEn)) C.about.parasEn.splice(i, 1); markDirty(true); renderAll(); return; }
    if (act === "addfact") { C.about.facts.push({ k: "", v: "", kEn: "", vEn: "" }); markDirty(true); renderAll(); return; }
    if (act === "addfaq") { C.faq = C.faq || {}; C.faq.items = C.faq.items || []; C.faq.items.push({ q: "", a: "", qEn: "", aEn: "" }); markDirty(true); renderAll(); return; }
    if (act === "delfaq") { if (!confirm("تمسح السؤال ده من الموقع؟")) return; C.faq.items.splice(i, 1); markDirty(true); renderAll(); return; }
    if (act === "delfact") { C.about.facts.splice(i, 1); markDirty(true); renderAll(); return; }
  });

  /* ---------- save ---------- */
  /* Keeps anything the remote copy has that this page never saw, applies the
     edits made here, and drops items with no video. A stale tab can no longer
     delete work. */
  function getP(o, path) {
    var cur = o, parts = path.split(".");
    for (var i = 0; i < parts.length; i++) { if (cur == null || typeof cur !== "object") return undefined; cur = cur[parts[i]]; }
    return cur;
  }
  /* remote is the base: a field this tab never loaded survives the save.
     A field this tab DOES hold wins, including an empty one — clearing must stick. */
  function deepMerge(remote, local) {
    var out = JSON.parse(JSON.stringify(remote || {}));
    Object.keys(local || {}).forEach(function (k) {
      var o = local[k], b = out[k];
      if (o && typeof o === "object" && !Array.isArray(o) && b && typeof b === "object" && !Array.isArray(b)) {
        out[k] = deepMerge(b, o);
      } else {
        out[k] = o;
      }
    });
    return out;
  }

  function mergeContent(remote, local) {
    var out = deepMerge(remote, local);
    var rItems = (remote && remote.work && remote.work.items) || [];
    var lItems = (local && local.work && local.work.items) || [];
    var rById = {};
    rItems.forEach(function (w) { if (w && w.id) rById[w.id] = w; });
    /* the dashboard list is authoritative: deleted items stay deleted, and an
       item keeps any remote field this tab never saw */
    var merged = lItems.filter(function (w) { return w && w.src; }).map(function (w) {
      return Object.assign({}, rById[w.id] || {}, w);
    });
    out.work = out.work || {};
    out.work.items = merged;
    return out;
  }

  function save(silent) {
    if (busy) { if (silent) pendingSave = true; return Promise.resolve(false); }
    busy = true;
    var btn = $("save");
    btn.disabled = true;
    note(silent ? "بيحفظ على الموقع…" : "بيحفظ…");
    return ghGetJson("content.json").then(function (cur) {
      C = mergeContent(cur.data, C);
      C.meta = C.meta || {};
      C.meta.updated = new Date().toISOString().slice(0, 10);   /* the footer date */
      renderAll();
      return ghPutJson("content.json", C, "Update site content", cur.sha);
    }).then(function (r) { SHA = (r && r.content && r.content.sha) || SHA; return r; }).then(function () {
      /* the per-piece share pages follow the content; a failure here must not
         make a good save look failed, so it comes back as a message instead */
      return syncSharePages(C).then(function () { return ""; }, function (e) { return String((e && e.message) || e); });
    }).then(function (shareErr) {
      dirty = false;
      markDirty(false);
      var d = $("dot"); if (d) d.classList.remove("dirty");
      var warn = shareErr ? " — صفحات المشاركة ما اتحدّثتش (" + shareErr + ")" : "";
      if (silent) {
        note("اتحفظ على الموقع ✓ — الفيديو ظاهر للعميل على طول" + warn);
        return true;
      }
      note("تم النشر — الموقع بياخد دقيقة يحدّث نفسه" + warn);
      $("saveMsg").innerHTML = 'تم النشر ✓ <a class="inline" href="index.html?t=' + Date.now() + '" target="_blank" rel="noopener">شوف الموقع</a>' +
        (shareErr ? ' <span style="color:#fca5a5;font-size:11px">(صفحات المشاركة: ' + esc(shareErr) + ')</span>' : "");
      btn.textContent = "تم ✓";
      setTimeout(function () { btn.textContent = "حفظ ونشر"; }, 2000);
      return true;
    }).catch(function (err) {
      if (silent) note("الفيديو اترفع، بس الحفظ على الموقع ما كملش — دوس حفظ ونشر. (" + err.message + ")");
      else note("الحفظ وقف: " + err.message);
      if (/401/.test(err.message)) {
        setToken("");
        $("tokOff").style.display = "block";
        $("tokOn").style.display = "none";
        var st2 = $("tokStat");
        if (st2) st2.textContent = "التوكن وقف. تعديلاتك لسه على الصفحة — الصق توكن جديد فوق ودوس «حفظ واختبار»، وهنحفظ اللي عملته.";
      }
      return false;
    }).then(function (ok) {
      busy = false; btn.disabled = false;
      if (pendingSave) { pendingSave = false; return save(true); }
      return ok;
    });
  }

  $("save").addEventListener("click", function () { save(false); });

  $("saveTok").addEventListener("click", function () {
    var t = ($("tok").value || "").trim();
    if (!t) { $("tokStat").textContent = "الصق التوكن الأول."; return; }
    $("tokStat").textContent = "بيتحقق…";
    verify(t).then(function (u) {
      setToken(t);
      $("tok").value = "";
      $("tokStat").textContent = "";
      if (dirty && C) {          /* edits made before the token stopped are kept and saved */
        $("tokOff").style.display = "none";
        $("tokOn").style.display = "block";
        $("tokWho").textContent = "متصل كـ @" + u.login;
        $("panels").style.display = "block";
        $("savebar").style.display = "block";
        return save(false);
      }
      boot(true);
    }).catch(function (e) { $("tokStat").textContent = e.message; });
  });

  $("resetTok").addEventListener("click", function () {
    setToken("");
    try { sessionStorage.clear(); } catch (e) {}
    try { localStorage.removeItem(KEY); } catch (e) {}
    $("tokOff").style.display = "block";
    $("tokOn").style.display = "none";
    $("panels").style.display = "none";
    $("savebar").style.display = "none";
  });

  /* ---------- boot ---------- */
  function boot(justConnected) {
    purgeLegacy();
    var t = getToken();
    if (!t) return;
    verify(t).then(function (u) {
      $("tokOff").style.display = "none";
      $("tokOn").style.display = "block";
      $("tokWho").textContent = "متصل كـ @" + u.login;
      return ghGetJson("content.json");
    }).then(function (res) {
      if (!res || !res.data) { note("مش لاقي content.json في الريبو"); return; }
      C = res.data; SHA = res.sha;
      renderAll();
      if (justConnected) note("جاهز — عدّل أي حاجة ودوس حفظ ونشر");
    }).catch(function (e) {
      if (justConnected) { alert(e.message); return; }
      setToken("");
      var st = $("tokStat");
      if (st) st.textContent = "التوكن اللي على الجهاز ده ما بقاش شغال (" + e.message + ") — اعمل واحد جديد من اللينك اللي فوق والصقه هنا.";
    });
  }
  boot(false);

  window.addEventListener("beforeunload", function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });
})();
