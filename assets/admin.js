"use strict";
(function () {
  var OWNER = "mahmodyousaf29-stack";
  var REPO = "mahmodyousaf29-stack.github.io";
  var BRANCH = "main";
  var API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  var KEY = "portfolio_pat";
  var MAX_MB = 60;

  var $ = function (id) { return document.getElementById(id); };
  var state = { file: null, poster: null, duration: 0, w: 0, h: 0, busy: false };

  /* ---------- token ---------- */
  function getToken() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setToken(t) { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} }

  function showConnected(login) {
    $("tokOff").style.display = "none";
    $("tokOn").style.display = "block";
    $("tokWho").textContent = "متصل كـ @" + login;
  }
  function showDisconnected() {
    $("tokOff").style.display = "block";
    $("tokOn").style.display = "none";
  }

  function ghErr(xhr) {
    try {
      var j = JSON.parse(xhr.responseText);
      return (j.message || "خطأ") + (j.errors && j.errors[0] && j.errors[0].message ? " — " + j.errors[0].message : "");
    } catch (e) { return "خطأ " + xhr.status; }
  }

  function verify(tok) {
    return fetch("https://api.github.com/user", {
      headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" },
      cache: "no-store"
    }).then(function (r) {
      if (r.status === 401) throw new Error("التوكن غلط أو اتقفل. اعمل واحد جديد.");
      if (!r.ok) throw new Error("جيت هب مردّش (" + r.status + ")");
      return r.json();
    }).then(function (u) {
      if ((u.login || "").toLowerCase() !== OWNER.toLowerCase()) {
        throw new Error("التوكن بتاع حساب تاني (@" + u.login + ") — لازم يكون بتاع @" + OWNER);
      }
      return u;
    });
  }

  $("saveTok").addEventListener("click", function () {
    var t = ($("tok").value || "").trim();
    if (!t) { $("tokStat").textContent = "الصق التوكن الأول."; return; }
    $("tokStat").textContent = "بيتحقق…";
    verify(t).then(function (u) {
      setToken(t);
      $("tok").value = "";
      $("tokStat").textContent = "";
      showConnected(u.login);
      loadList();
    }).catch(function (e) {
      $("tokStat").textContent = e.message;
    });
  });

  $("resetTok").addEventListener("click", function () {
    setToken("");
    showDisconnected();
    $("tokStat").textContent = "";
  });

  /* ---------- helpers ---------- */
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
  function fmtDur(s) {
    s = Math.round(s || 0);
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  function mb(n) { return (n / 1048576).toFixed(1) + " ميجا"; }

  function setBar(pct, text) {
    var bar = $("bar"), fill = $("barFill");
    if (pct == null) { bar.classList.remove("on"); return; }
    bar.classList.add("on");
    fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
    if (text) $("stat").textContent = text;
  }

  /* ---------- api ---------- */
  function ghGetJson(path) {
    var url = API + "/contents/" + path + "?ref=" + BRANCH + "&t=" + Date.now();
    return fetch(url, {
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json" },
      cache: "no-store"
    }).then(function (r) {
      if (r.status === 404) return { data: null, sha: null };
      if (!r.ok) throw new Error("مش عارف يقرا " + path + " (" + r.status + ")");
      return r.json().then(function (j) {
        return { data: JSON.parse(b64ToUtf8(j.content)), sha: j.sha };
      });
    });
  }

  function ghPutJson(path, obj, msg, sha, onProgress) {
    var body = JSON.stringify({
      message: msg, content: utf8ToB64(JSON.stringify(obj, null, 2)), branch: BRANCH, sha: sha || undefined
    });
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open("PUT", API + "/contents/" + path);
      xhr.setRequestHeader("Authorization", "Bearer " + getToken());
      xhr.setRequestHeader("Accept", "application/vnd.github+json");
      xhr.setRequestHeader("Content-Type", "application/json");
      if (onProgress) xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onload = function () {
        if (xhr.status < 300) resolve(JSON.parse(xhr.responseText));
        else reject(new Error(ghErr(xhr)));
      };
      xhr.onerror = function () { reject(new Error("الشبكة قطعت — جرب تاني")); };
      xhr.send(body);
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

  function ghDeleteFile(path) {
    return fetch(API + "/contents/" + path + "?ref=" + BRANCH, {
      headers: { Authorization: "Bearer " + getToken(), Accept: "application/vnd.github+json" },
      cache: "no-store"
    }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("مش عارف يمسح " + path);
      return r.json();
    }).then(function (j) {
      if (!j) return null;
      return fetch(API + "/contents/" + path, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + getToken(),
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: "Remove " + path, sha: j.sha, branch: BRANCH })
      }).then(function (r) { if (!r.ok && r.status !== 404) throw new Error("فشل المسح " + path); });
    });
  }

  /* ---------- video prep ---------- */
  function loadVideo(file) {
    return new Promise(function (res, rej) {
      var v = document.createElement("video");
      v.preload = "auto";
      v.muted = true;
      v.playsInline = true;
      v.src = URL.createObjectURL(file);
      v.onloadedmetadata = function () { res(v); };
      v.onerror = function () { rej(new Error("الملف ده مش فيديو مقروء")); };
    });
  }

  function makePoster(v) {
    return new Promise(function (res) {
      var w = Math.min(720, v.videoWidth || 720);
      w -= w % 2;
      var h = Math.round((v.videoHeight || 1280) * (w / (v.videoWidth || 720)));
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      var t = Math.min(1.2, Math.max(0.1, (v.duration || 2) * 0.1));
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        try { ctx.drawImage(v, 0, 0, w, h); } catch (e) {}
        c.toBlob(function (b) { res(b); }, "image/jpeg", 0.82);
      };
      v.onseeked = finish;
      setTimeout(finish, 2500);
      try { v.currentTime = t; } catch (e) { finish(); }
    });
  }

  /* Only compress when the browser can record real H.264 MP4 — anything else
     (VP9/Opus in an mp4 wrapper) fails to play on iPhones, so we skip it. */
  function mp4Mime() {
    if (!window.MediaRecorder) return null;
    var m = "video/mp4;codecs=avc1.42E01E,mp4a.40.2";
    try { return MediaRecorder.isTypeSupported(m) ? m : null; } catch (e) { return null; }
  }

  function transcode(file, onProgress) {
    var mime = mp4Mime();
    if (!mime) return Promise.resolve(null);
    return loadVideo(file).then(function (v) {
      var tw = Math.min(1080, v.videoWidth || 1080);
      tw -= tw % 2;
      var th = Math.round(((v.videoHeight || 1920) * (tw / (v.videoWidth || 1080))) / 2) * 2;
      var c = document.createElement("canvas");
      c.width = tw; c.height = th;
      var ctx = c.getContext("2d");
      var stream = c.captureStream(30);
      var ac, src, dest;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        src = ac.createMediaElementSource(v);
        dest = ac.createMediaStreamDestination();
        src.connect(dest);
        dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      } catch (e) {
        return null;
      }
      var rec;
      try {
        rec = new MediaRecorder(stream, {
          mimeType: mime, videoBitsPerSecond: 2500000, audioBitsPerSecond: 96000
        });
      } catch (e) { return null; }

      var chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      var stopped = new Promise(function (res) { rec.onstop = res; });

      return new Promise(function (resolve) {
        var done = false;
        var finish = function () {
          if (done) return;
          done = true;
          try { rec.stop(); } catch (e) {}
          stopped.then(function () {
            try { if (ac && ac.close) ac.close(); } catch (e) {}
            var blob = new Blob(chunks, { type: mime });
            resolve(blob && blob.size > 1000 ? blob : null);
          });
        };
        v.onended = finish;
        rec.start(1000);
        v.currentTime = 0;
        v.muted = false;
        var draw = function () {
          if (v.ended || v.paused) return;
          ctx.drawImage(v, 0, 0, tw, th);
          requestAnimationFrame(draw);
        };
        v.play().then(function () {
          draw();
          var tick = setInterval(function () {
            if (onProgress && v.duration) onProgress(Math.min(0.99, v.currentTime / v.duration));
            if (v.ended) clearInterval(tick);
          }, 300);
        }).catch(function () { finish(); });
        setTimeout(finish, ((v.duration || 60) + 20) * 1000);
      });
    }).catch(function () { return null; });
  }

  /* ---------- file pick ---------- */
  $("file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > MAX_MB * 1048576) {
      $("stat").textContent = "الملف " + mb(f.size) + " — أكبر من " + MAX_MB + " ميجا. من CapCut اصدّر بجودة أقل شوية (1080p) وبعدين ارفعه.";
      e.target.value = "";
      return;
    }
    state.file = f;
    state.poster = null;
    $("stat").textContent = "بيجهّز الصورة المصغرة…";
    loadVideo(f).then(function (v) {
      state.duration = v.duration || 0;
      state.w = v.videoWidth; state.h = v.videoHeight;
      return makePoster(v);
    }).then(function (blob) {
      state.poster = blob;
      var img = $("prevImg");
      if (blob) { img.src = URL.createObjectURL(blob); img.style.display = "block"; }
      $("prev").style.display = "flex";
      $("prevName").textContent = f.name;
      $("prevMeta").textContent = mb(f.size) + " · " + fmtDur(state.duration) +
        (state.w ? " · " + state.w + "×" + state.h : "");
      $("stat").textContent = "";
      var cb = $("compress");
      cb.checked = f.size > 22 * 1048576 && !!mp4Mime();
      if (!mp4Mime()) {
        cb.checked = false; cb.disabled = true;
        cb.parentNode.style.opacity = ".45";
        cb.parentNode.title = "الضغط مش متاح على المتصفح ده — الفيديو بيترفع زي ما هو";
      }
      if (!$("wTitle").value) {
        $("wTitle").value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      }
    }).catch(function (err) {
      $("stat").textContent = err.message;
      state.file = null;
    });
  });

  /* ---------- upload ---------- */
  $("go").addEventListener("click", function () {
    if (state.busy) return;
    if (!getToken()) { $("stat").textContent = "اربط حسابك الأول (خطوة ١)."; return; }
    if (!state.file) { $("stat").textContent = "اختار فيديو الأول."; return; }
    var title = ($("wTitle").value || "").trim();
    if (!title) { $("stat").textContent = "اكتب اسم الشغل."; return; }
    var client = ($("wClient").value || "").trim();
    var tag = $("wTag").value;

    state.busy = true;
    $("go").disabled = true;
    $("done").style.display = "none";

    var file = state.file;
    var id = "w" + Date.now().toString(36);
    var blob = file, ext = "mp4";

    var prep = Promise.resolve(file);
    if ($("compress").checked && mp4Mime()) {
      setBar(0, "بيضغط الفيديو… 0%");
      prep = transcode(file, function (p) {
        setBar(p * 20, "بيضغط الفيديو… " + Math.round(p * 100) + "%");
      }).then(function (out) {
        if (out && out.size < file.size * 0.92) { return out; }
        return file;
      });
    }

    prep.then(function (out) {
      blob = out;
      ext = (blob.type || "").indexOf("webm") >= 0 ? "webm" : "mp4";
      var vpath = "work/" + id + "." + ext;
      var ppath = "work/" + id + ".jpg";
      var pct0 = 20;
      return ghPutFile(vpath, blob, "Add " + id, function (p) {
        setBar(pct0 + p * 52, "بيرفع الفيديو… " + Math.round(p * 100) + "%");
      }).then(function () {
        setBar(74, "بيرفع الصورة المصغرة…");
        return state.poster ? ghPutFile(ppath, state.poster, "Poster " + id, function (p) {
          setBar(74 + p * 6, "بيرفع الصورة المصغرة… " + Math.round(p * 100) + "%");
        }) : null;
      }).then(function () {
        setBar(82, "بيحدّث قائمة الشغل…");
        return ghGetJson("works.json");
      }).then(function (cur) {
        var arr = Array.isArray(cur.data) ? cur.data : [];
        arr.unshift({
          id: id, title: title, client: client, tag: tag,
          src: vpath, poster: state.poster ? ppath : "reel1.jpg",
          duration: fmtDur(state.duration)
        });
        return ghPutJson("works.json", arr, "Add work: " + title, cur.sha, function (p) {
          setBar(82 + p * 18, "بيحدّث قائمة الشغل…");
        });
      }).then(function () {
        setBar(100, "تم الرفع ✓");
        var d = $("done");
        d.style.display = "block";
        d.innerHTML = "<b>الفيديو اترفع.</b> الموقع بياخد دقيقة تقريباً يحدّث نفسه. " +
          '<a class="inline" href="index.html?t=' + Date.now() + '#work" target="_blank" rel="noopener">افتح الموقع</a>';
        $("file").value = "";
        $("prev").style.display = "none";
        $("wTitle").value = ""; $("wClient").value = "";
        state.file = null; state.poster = null;
        loadList();
      });
    }).catch(function (err) {
      setBar(null);
      $("stat").textContent = "الرفع وقف: " + err.message;
      if (/401|Bad credentials/i.test(err.message)) {
        setToken(""); showDisconnected();
        $("stat").textContent = "التوكن بطل شغل — اربط حسابك تاني.";
      }
    }).then(function () {
      state.busy = false;
      $("go").disabled = false;
    });
  });

  /* ---------- list ---------- */
  function loadList() {
    var box = $("list");
    if (!getToken()) { box.innerHTML = '<span class="stat">اربط حسابك الأول.</span>'; return; }
    box.innerHTML = '<span class="stat">بيحمّل…</span>';
    ghGetJson("works.json").then(function (cur) {
      var arr = Array.isArray(cur.data) ? cur.data : [];
      if (!arr.length) { box.innerHTML = '<span class="stat">مفيش شغل مرفوع لسه.</span>'; return; }
      box.innerHTML = "";
      arr.forEach(function (w) {
        var el = document.createElement("div");
        el.className = "item";
        el.innerHTML =
          '<div class="l"><img src="' + (w.poster || "reel1.jpg") + '" alt="">' +
          "<div><b>" + (w.title || "") + "</b><small>" + (w.tag || "") +
          (w.client ? " · " + w.client : "") + (w.duration ? " · " + w.duration : "") + "</small></div></div>" +
          '<button type="button">امسح</button>';
        el.querySelector("button").addEventListener("click", function () {
          if (!confirm("تمسح \"" + (w.title || "") + "\" من الموقع؟")) return;
          el.querySelector("button").disabled = true;
          var next = arr.filter(function (x) { return x.id !== w.id; });
          ghPutJson("works.json", next, "Remove work: " + (w.title || ""), cur.sha)
            .then(function () {
              /* sequential: two commits on the same branch in parallel race each other */
              return ghDeleteFile(w.src).then(function () {
                if (w.poster && w.poster.indexOf("work/") === 0) return ghDeleteFile(w.poster);
              });
            })
            .then(function () { loadList(); })
            .catch(function (err) {
              el.querySelector("button").disabled = false;
              alert("المسح ما نفعش: " + err.message);
            });
        });
        box.appendChild(el);
      });
    }).catch(function (err) {
      box.innerHTML = '<span class="stat">' + err.message + "</span>";
    });
  }

  /* ---------- boot ---------- */
  var t = getToken();
  if (t) {
    verify(t).then(function (u) { showConnected(u.login); loadList(); })
      .catch(function () { setToken(""); showDisconnected(); });
  } else {
    showDisconnected();
    loadList();
  }
})();
