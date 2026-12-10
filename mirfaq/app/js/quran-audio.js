/* مِرفاق — المصحف الصوتي (v4.4): القائمة من data/mf_reciters.json — ٢٦ مرتل + ٥ مجود */
(function () {
  const $ = (i) => document.getElementById(i);
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const pad = (n) => String(n).padStart(3, "0");
  const RESUME = "mirfaq.quranAudioResume", DL = "mirfaq.quranAudioDL", DLMIG = "mirfaq.quranAudioDL.migrated";
  // ترتيب القائمة القديمة (١٦ قارئًا) — لازم لترحيل نقطة التوقف المحفوظة بالرقم
  const LEGACY_ORDER = ["محمد صديق المنشاوي", "محمود خليل الحصري", "عبدالباسط عبدالصمد", "محمود علي البنا", "عبدالرحمن السديس", "محمد أيوب", "فارس عباد", "ماهر المعيقلي", "سعد الغامدي", "ياسر الدوسري", "أحمد بن علي العجمي", "علي بن عبدالرحمن الحذيفي", "محمد الطبلاوي", "مصطفى إسماعيل", "إدريس أبكر", "أحمد نعينع"];
  const SECTIONS = [["murattal", "مرتل"], ["mujawwad", "مجود"]];

  const byId = (id) => MF_RECITERS.find((r) => r.id === id) || null;
  const isItems = (r) => !!(r && r.items && r.items.length);
  function tracksOf(r) {
    if (isItems(r)) return r.items.map((it, i) => ({ k: "i" + i, idx: i + 1, surah: 0, name: it.t, u: it.u }));
    return MF_SURAHS.map((n, i) => ({ k: i + 1, idx: i + 1, surah: i + 1, name: "سورة " + n, u: r.server + pad(i + 1) + ".mp3" }));
  }
  const trackOf = (r, k) => tracksOf(r).find((t) => String(t.k) === String(k)) || null;
  // خادم islamweb لا يسمح بالتنزيل عبر الويب (لا يدعم CORS) — التشغيل يعمل، التنزيل لا
  const canDl = (r) => !(r && r.source === "islamweb");

  // ---------- التخزين دون اتصال: Cache API إن وُجد، وإلا IndexedDB ----------
  const idbOpen = () => new Promise((ok, no) => {
    try { const q = indexedDB.open("mirfaq-quran-audio", 1); q.onupgradeneeded = () => q.result.createObjectStore("a"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); } catch (e) { no(e); }
  });
  const idbReq = (mode, fn) => idbOpen().then((d) => new Promise((ok, no) => { const t = d.transaction("a", mode), r = fn(t.objectStore("a")); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }));
  async function storeGet(u) {
    if (window.caches) { try { const c = await caches.open("mirfaq-quran-audio"); const m = await c.match(u); if (m) return await m.blob(); } catch (e) {} }
    try { return (await idbReq("readonly", (o) => o.get(u))) || null; } catch (e) { return null; }
  }
  async function storePut(u, resp) {
    if (window.caches) { try { const c = await caches.open("mirfaq-quran-audio"); await c.put(u, resp); return; } catch (e) {} }
    const b = await resp.blob(); await idbReq("readwrite", (o) => o.put(b, u));
  }
  async function storeDel(u) {
    if (window.caches) { try { const c = await caches.open("mirfaq-quran-audio"); await c.delete(u); } catch (e) {} }
    try { await idbReq("readwrite", (o) => o.delete(u)); } catch (e) {}
  }

  // ---------- التنزيلات ونقطة التوقف: مفتاحها معرّف القارئ ----------
  const dl = () => { try { return JSON.parse(localStorage.getItem(DL) || "{}"); } catch (e) { return {}; } };
  const setDl = (x) => localStorage.setItem(DL, JSON.stringify(x));
  const dlOf = (id) => dl()[id] || {};
  function migrate() {
    if (!localStorage.getItem(DLMIG)) {
      try {
        const old = JSON.parse(localStorage.getItem(DL) || "{}"), out = {};
        Object.keys(old).forEach((name) => {
          const r = MF_RECITERS.find((x) => x.name === name && x.kind === "murattal") || MF_RECITERS.find((x) => x.name === name);
          if (!r) return;
          out[r.id] = out[r.id] || {};
          Object.keys(old[name] || {}).forEach((s) => { out[r.id][s] = 1; });
        });
        localStorage.setItem(DL, JSON.stringify(out));
      } catch (e) {}
      localStorage.setItem(DLMIG, "1");
    }
    try {
      const r = JSON.parse(localStorage.getItem(RESUME) || "null");
      if (r && r.id === undefined && typeof r.r === "number") {
        const name = LEGACY_ORDER[r.r], e = name ? MF_RECITERS.find((x) => x.name === name && x.kind === "murattal") : null;
        if (e && r.s) localStorage.setItem(RESUME, JSON.stringify({ id: e.id, k: r.s, t: r.t || 0 }));
        else localStorage.removeItem(RESUME);
      }
    } catch (e) {}
  }

  const audio = new Audio(); audio.preload = "auto";
  let cur = null, cont = true, sleepT = null;
  const say = (t) => { const e = $("qa-pl-sub"); if (e && cur) { const r = byId(cur.id); if (r) e.textContent = r.name + (t ? " · " + t : ""); } };

  // ---------- قائمة القرّاء: قسمان — مرتل ثم مجود ----------
  function drawReciters(f) {
    const box = $("qa-reciters"); box.innerHTML = "";
    const q = (f || "").trim();
    SECTIONS.forEach(([kind, label]) => {
      const all = MF_RECITERS.filter((r) => r.kind === kind);
      const items = all.filter((r) => !q || r.name.includes(q));
      if (!items.length) return;
      const h = document.createElement("h3"); h.className = "qa-gtitle";
      h.textContent = label + " · " + ar(all.length);
      box.appendChild(h);
      const grid = document.createElement("div"); grid.className = "qa-rgrid";
      items.forEach((r) => {
        const c = document.createElement("button"); c.type = "button"; c.className = "qa-rcard";
        c.innerHTML = "<span class='qa-rplay'><i data-icon='play'></i></span>" +
          "<span class='qa-rtxt'><span class='qa-rname'>" + r.name + "</span>" +
          "<span class='qa-rstyle'>" + r.style + "</span></span>" +
          "<span class='qa-badge " + (kind === "mujawwad" ? "qa-badge-mj" : "qa-badge-mr") + "'>" + label + "</span>";
        c.onclick = () => openReciter(r.id);
        grid.appendChild(c);
      });
      box.appendChild(grid);
    });
    if (!box.children.length) { const e = document.createElement("p"); e.className = "qa-empty"; e.textContent = "لا يوجد قارئ بهذا الاسم."; box.appendChild(e); }
    if (window.mfIcons) mfIcons();
  }

  // ---------- قائمة السور أو التلاوات ----------
  let openR = null, onlyDl = false;
  const active = {}; // "id:k" -> { ctrl, pct }
  const SPIN = "<span class='qa-spin' aria-hidden='true'></span>";

  function openReciter(id) {
    const r = byId(id); if (!r) return;
    openR = id;
    $("qa-view-r").style.display = "none"; $("qa-view-s").style.display = "";
    $("qa-r-title").textContent = r.name;
    onlyDl = false;
    document.querySelectorAll(".qa-chip").forEach((c) => c.classList.toggle("on", c.dataset.f === "all"));
    const chips = document.querySelectorAll(".qa-chip");
    if (chips[0]) chips[0].textContent = isItems(r) ? "كل التلاوات" : "كل السور";
    const ss = $("qa-s-search");
    if (ss) ss.placeholder = isItems(r) ? "ابحث في التلاوات…" : "ابحث عن سورة بالاسم أو الرقم…";
    drawTracks("");
  }

  function drawTracks(f) {
    const box = $("qa-surahs"); box.innerHTML = "";
    const r = byId(openR); if (!r) return;
    const list = tracksOf(r), st = dlOf(openR), q = (f || "").trim(), items = isItems(r);
    const got = Object.keys(st).length;
    const sum = $("qa-r-sum");
    if (sum) sum.textContent = got
      ? "المنزّل على جهازك: " + ar(got) + " من " + ar(list.length) + (items ? " تلاوة" : " سورة")
      : (items ? ar(list.length) + " تلاوة جاهزة للاستماع" : "لم تُنزَّل أي سورة بعد");
    let shown = 0;
    list.forEach((t) => {
      if (q) {
        const hay = items ? t.name : (MF_SURAHS[t.surah - 1] || "");
        if (hay.indexOf(q) < 0 && String(t.idx) !== q && ar(t.idx) !== q) return;
      }
      if (onlyDl && !st[t.k]) return;
      shown++;
      const row = document.createElement("div"); row.className = "qa-srow"; row.dataset.k = t.k;
      const badge = (!items && t.surah) ? " <i class='mk-b mk-" + (mfSurahType(t.surah) === "مدنية" ? "md" : "mk") + "'>" + mfSurahType(t.surah) + "</i>" : "";
      row.innerHTML = "<span class='qa-snum'><b>" + ar(t.idx) + "</b></span>" +
        "<span class='qa-sinfo'><span class='qa-sname'>" + t.name + badge + "</span><span class='qa-ssub'></span></span>" +
        (canDl(r) ? "<button class='qa-sdl' type='button'></button>" : "") +
        "<button class='qa-splay' type='button' aria-label='تشغيل " + t.name + "'><i data-icon='play'></i></button>";
      row.querySelector(".qa-splay").onclick = () => playTrack(openR, t.k, true, 0);
      const dlb = row.querySelector(".qa-sdl"); if (dlb) dlb.onclick = () => dlClick(openR, t.k);
      box.appendChild(row);
      paintRow(row);
    });
    if (!shown) { const e = document.createElement("p"); e.className = "qa-empty"; e.textContent = onlyDl ? (items ? "لا توجد تلاوات منزّلة لهذا القارئ." : "لا توجد سور منزّلة لهذا القارئ.") : "لا توجد نتائج."; box.appendChild(e); }
    if (window.mfIcons) mfIcons();
  }

  // يحدّث مظهر صف واحد: حالة التنزيل والتشغيل
  function paintRow(row) {
    if (!row) return;
    const r = byId(openR); if (!r) return;
    const k = row.dataset.k, t = trackOf(r, k); if (!t) return;
    const got = dlOf(openR)[k], ac = active[openR + ":" + k], btn = row.querySelector(".qa-sdl"), sub = row.querySelector(".qa-ssub");
    const dlable = canDl(r);
    const isCur = cur && cur.id === openR && String(cur.k) === String(k);
    row.classList.toggle("is-cur", !!isCur);
    row.classList.toggle("is-loading", !!isCur && loading);
    row.classList.toggle("is-playing", !!isCur && !audio.paused && !loading);
    if (!dlable) {
      sub.textContent = isCur && loading ? "جارٍ التحميل…" : "تُشغَّل عبر الإنترنت · بلا تنزيل";
      const pl0 = row.querySelector(".qa-splay");
      pl0.innerHTML = isCur && loading ? SPIN : "<i data-icon='" + (isCur && !audio.paused ? "pause" : "play") + "'></i>";
      if (window.mfIcons) mfIcons(row);
      return;
    }
    btn.className = "qa-sdl" + (ac ? " busy" : got ? " done" : "");
    if (ac) {
      btn.setAttribute("aria-label", "إلغاء التنزيل");
      btn.innerHTML = "<span class='qa-ring' style='--p:" + (ac.pct || 0) + "'></span><span class='qa-pct'>" + (ac.pct ? ar(ac.pct) + "٪" : "…") + "</span>";
      sub.textContent = "جارٍ التنزيل… اضغط للإلغاء";
    } else if (got) {
      btn.setAttribute("aria-label", "حذف التنزيل");
      btn.innerHTML = "<i data-icon='check'></i>";
      sub.textContent = "مُنزّلة · تعمل دون اتصال";
    } else {
      btn.setAttribute("aria-label", "تنزيل");
      btn.innerHTML = "<i data-icon='download'></i>";
      sub.textContent = isCur && loading ? "جارٍ التحميل…" : "تُشغَّل عبر الإنترنت";
    }
    if (isCur && loading && !ac) sub.textContent = "جارٍ التحميل…";
    const pl = row.querySelector(".qa-splay");
    pl.innerHTML = isCur && loading ? SPIN : "<i data-icon='" + (isCur && !audio.paused ? "pause" : "play") + "'></i>";
    if (window.mfIcons) mfIcons(row);
  }
  const rowOf = (k) => document.querySelector(".qa-srow[data-k='" + k + "']");
  const repaintAll = () => document.querySelectorAll(".qa-srow").forEach(paintRow);

  async function dlClick(rid, k) {
    const r = byId(rid), t = trackOf(r, k); if (!t || !canDl(r)) return;
    const key = rid + ":" + k;
    if (active[key]) { active[key].ctrl.abort(); return; }
    if (dlOf(rid)[k]) {
      const ok = await mfUI.confirm("حذف " + t.name + " من التنزيلات؟ ستحتاج إلى الإنترنت لسماعها بعد ذلك.", { okText: "حذف", danger: true });
      if (ok) { await storeDel(t.u); const st = dl(); if (st[rid]) delete st[rid][k]; setDl(st); if (rid === openR) drawTracks($("qa-s-search").value); }
      return;
    }
    downloadTrack(rid, k);
  }
  async function downloadTrack(rid, k) {
    const r = byId(rid), t = trackOf(r, k); if (!t) return;
    const u = t.u, key = rid + ":" + k, ctrl = new AbortController();
    active[key] = { ctrl, pct: 0 }; paintRow(rowOf(k));
    try {
      const resp = await fetch(u, { signal: ctrl.signal });
      if (!resp.ok) throw new Error("http");
      const total = +resp.headers.get("content-length") || 0;
      let blob;
      if (resp.body && resp.body.getReader && total) {
        const rd = resp.body.getReader(), parts = []; let got = 0, last = -1;
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          parts.push(value); got += value.length;
          const pc = Math.min(99, Math.floor(got * 100 / total));
          if (pc !== last) { last = pc; active[key].pct = pc; if (rid === openR) paintRow(rowOf(k)); }
        }
        blob = new Blob(parts, { type: "audio/mpeg" });
      } else blob = await resp.blob();
      await storePut(u, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
      const st = dl(); st[rid] = st[rid] || {}; st[rid][k] = 1; setDl(st);
      delete active[key];
      if (mfUI.toast) mfUI.toast("اكتمل تنزيل " + t.name);
    } catch (e) {
      delete active[key];
      if (mfUI.toast) mfUI.toast(e && e.name === "AbortError" ? "أُلغي التنزيل" : "تعذّر التنزيل. تحقق من الاتصال بالإنترنت ومن المساحة المتاحة.");
    }
    if (rid === openR) { paintRow(rowOf(k)); drawTracks($("qa-s-search").value); }
  }

  // ---------- التشغيل ----------
  let playTok = 0, loading = false;
  function setLoading(v) { loading = v; const pl = $("qa-player"); if (pl) pl.classList.toggle("is-loading", v); const pb = $("qa-play"); if (pb) pb.innerHTML = v ? SPIN : "<i data-icon='" + (audio.paused ? "play" : "pause") + "'></i>"; if (window.mfIcons) mfIcons(pl); repaintAll(); }
  function neighbours(rid, k) {
    const r = byId(rid), list = tracksOf(r), i = list.findIndex((t) => String(t.k) === String(k));
    return { prev: i > 0 ? list[i - 1] : null, next: i > -1 && i < list.length - 1 ? list[i + 1] : null, r: r };
  }
  function playTrack(rid, k, continuous, pos) {
    const r = byId(rid), t = trackOf(r, k); if (!t) return;
    cur = { id: rid, k: k }; cont = continuous !== false;
    const u = t.u, tok = ++playTok;
    setLoading(true);
    const setSrc = (src) => {
      if (tok !== playTok) return;
      audio.src = src; setLoading(true); say("جارٍ التحميل…");
      if (pos) audio.addEventListener("loadedmetadata", () => { try { audio.currentTime = pos; } catch (e) {} }, { once: true });
      const pr = audio.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === "NotAllowedError") say("اضغط زر التشغيل للمتابعة"); });
    };
    storeGet(u).then((b) => setSrc(b ? URL.createObjectURL(b) : u)).catch(() => setSrc(u));
    showPlayer(); saveResume(pos || 0);
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.name, artist: r.name, album: "مِرفاق — المصحف الصوتي" });
      navigator.mediaSession.setActionHandler("play", () => audio.play());
      navigator.mediaSession.setActionHandler("pause", () => audio.pause());
      navigator.mediaSession.setActionHandler("previoustrack", () => { const n = neighbours(cur.id, cur.k); if (n.prev) playTrack(cur.id, n.prev.k, cont, 0); });
      navigator.mediaSession.setActionHandler("nexttrack", () => { const n = neighbours(cur.id, cur.k); if (n.next) playTrack(cur.id, n.next.k, cont, 0); });
    }
  }
  function showPlayer() {
    const r = byId(cur.id), t = trackOf(r, cur.k); if (!t) return;
    $("qa-player").style.display = "";
    $("qa-pl-title").textContent = t.name;
    $("qa-pl-sub").textContent = r.name;
  }
  function saveResume(t) { if (cur) localStorage.setItem(RESUME, JSON.stringify({ id: cur.id, k: cur.k, t: Math.floor(t || audio.currentTime || 0) })); }
  audio.addEventListener("playing", () => { say(""); setLoading(false); });
  audio.addEventListener("canplay", () => { if (!audio.paused) setLoading(false); });
  audio.addEventListener("pause", () => repaintAll());
  audio.addEventListener("progress", () => { try { const e = audio.buffered.length ? audio.buffered.end(audio.buffered.length - 1) : 0, d = audio.duration || 0; const bf = $("qa-buf"); if (bf && d) bf.style.width = Math.min(100, e / d * 100) + "%"; } catch (x) {} });
  audio.addEventListener("waiting", () => { say("جارٍ التحميل…"); setLoading(true); });
  audio.addEventListener("error", () => { setLoading(false); say(navigator.onLine === false ? "لا يوجد اتصال بالإنترنت. نزّل السورة لتستمع إليها دون اتصال." : "تعذّر تشغيل هذا التسجيل. تحقق من الاتصال ثم أعد المحاولة."); });
  audio.addEventListener("ended", () => { if (!cur || !cont) return; const n = neighbours(cur.id, cur.k); if (n.next) playTrack(cur.id, n.next.k, true, 0); });
  audio.addEventListener("timeupdate", () => { saveResume(); const b = $("qa-seek"); if (b && audio.duration) { b.max = audio.duration; b.value = audio.currentTime; $("qa-t-cur").textContent = fmt(audio.currentTime); $("qa-t-dur").textContent = fmt(audio.duration); } });
  const fmt = (t) => { t = Math.floor(t || 0); return ar(Math.floor(t / 60)) + ":" + ar(String(t % 60).padStart(2, "0")); };

  // ---------- مؤقت النوم ----------
  function setSleep(min) {
    clearTimeout(sleepT);
    if (!min) { $("qa-sleep").textContent = "مؤقت النوم"; return; }
    sleepT = setTimeout(() => { audio.pause(); if (mfUI.toast) mfUI.toast("توقف التشغيل (مؤقت النوم)"); $("qa-sleep").textContent = "مؤقت النوم"; }, min * 60000);
    $("qa-sleep").textContent = "يتوقف بعد " + ar(min) + " د";
  }

  // ---------- إقلاع ----------
  document.addEventListener("DOMContentLoaded", () => {
    migrate();
    drawReciters("");
    $("qa-r-search").addEventListener("input", (e) => drawReciters(e.target.value));
    document.querySelectorAll(".qa-chip").forEach((c) => c.onclick = () => { onlyDl = c.dataset.f === "dl"; document.querySelectorAll(".qa-chip").forEach((x) => x.classList.toggle("on", x === c)); drawTracks($("qa-s-search").value); });
    $("qa-s-search").addEventListener("input", (e) => drawTracks(e.target.value));
    $("qa-back").onclick = () => { $("qa-view-s").style.display = "none"; $("qa-view-r").style.display = ""; };
    $("qa-play").onclick = () => audio.paused ? audio.play() : audio.pause();
    audio.addEventListener("play", () => { if (!loading) $("qa-play").innerHTML = "<i data-icon='pause'></i>"; if (window.mfIcons) mfIcons(); repaintAll(); });
    audio.addEventListener("pause", () => { if (!loading) $("qa-play").innerHTML = "<i data-icon='play'></i>"; if (window.mfIcons) mfIcons(); });
    $("qa-prev").onclick = () => { if (!cur) return; const n = neighbours(cur.id, cur.k); if (n.prev) playTrack(cur.id, n.prev.k, cont, 0); };
    $("qa-next").onclick = () => { if (!cur) return; const n = neighbours(cur.id, cur.k); if (n.next) playTrack(cur.id, n.next.k, cont, 0); };
    $("qa-seek").addEventListener("input", (e) => { audio.currentTime = +e.target.value; });
    $("qa-speed").onchange = (e) => { audio.playbackRate = +e.target.value; };
    $("qa-sleep").onclick = async () => {
      const v = await mfUI.prompt("مؤقت النوم بالدقائق (0 لإلغائه):", "");
      const n = Math.max(0, Math.round(+v || 0)); setSleep(n || null);
    };
    $("qa-stop").onclick = () => { audio.pause(); $("qa-player").style.display = "none"; };
    // أكمل من حيث توقفت
    try {
      const r = JSON.parse(localStorage.getItem(RESUME) || "null");
      const rec = r && r.id ? byId(r.id) : null, t = rec ? trackOf(rec, r.k) : null;
      if (rec && t) {
        const b = $("qa-resume"); b.style.display = "";
        b.textContent = "أكمل: " + t.name + " · " + rec.name;
        b.onclick = () => playTrack(rec.id, r.k, true, r.t);
      }
    } catch (e) {}
    // فتح مباشر على قارئ: #r=<id> أو #r=INDEX (الطريقة القديمة)
    const h = location.hash.match(/r=([^&]+)/);
    if (h) {
      const v = decodeURIComponent(h[1]);
      const rec = byId(v) || MF_RECITERS[Math.min(MF_RECITERS.length - 1, +v || 0)];
      if (rec) openReciter(rec.id);
    }
  });
})();
