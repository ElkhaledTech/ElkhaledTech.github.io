/* مِرفاق — المصحف الصوتي (v4.3): مصدر الصوت mp3quran.net CDN */
(function () {
  const $ = (i) => document.getElementById(i);
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const pad = (n) => String(n).padStart(3, "0");
  const RESUME = "mirfaq.quranAudioResume", DL = "mirfaq.quranAudioDL";
  const url = (r, s) => MF_RECITERS[r].server + pad(s) + ".mp3";
  const dl = () => { try { return JSON.parse(localStorage.getItem(DL) || "{}"); } catch (e) { return {}; } };
  const setDl = (x) => localStorage.setItem(DL, JSON.stringify(x));
  const audio = new Audio(); audio.preload = "auto";
  let cur = null, cont = true, sleepT = null;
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
  const say = (t) => { const e = $("qa-pl-sub"); if (e && cur) e.textContent = MF_RECITERS[cur.r].name + (t ? " · " + t : ""); };
  // ---------- قائمة القرّاء ----------
  const GROUPS = [["eg", "قرّاء مصريون"], ["sa", "قرّاء سعوديون"], ["ot", "قرّاء آخرون"]];
  function drawReciters(f) {
    const box = $("qa-reciters"); box.innerHTML = "";
    GROUPS.forEach(([g, title]) => {
      const items = MF_RECITERS.map((r, i) => [r, i]).filter(([r]) => r.country === g && (!f || r.name.includes(f)));
      if (!items.length) return;
      const h = document.createElement("h3"); h.className = "qa-gtitle"; h.textContent = title; box.appendChild(h);
      const grid = document.createElement("div"); grid.className = "qa-rgrid";
      items.forEach(([r, i]) => {
        const c = document.createElement("button"); c.type = "button"; c.className = "qa-rcard";
        c.innerHTML = "<span class='qa-rplay'><i data-icon='play'></i></span><span class='qa-rtxt'><span class='qa-rname'>" + r.name + "</span><span class='qa-rstyle'>" + r.style.replace("حفص عن عاصم - ", "") + "</span></span>";
        c.onclick = () => openReciter(i);
        grid.appendChild(c);
      });
      box.appendChild(grid);
    });
    if (window.mfIcons) mfIcons();
  }
  // ---------- سور قارئ ----------
  let openR = 0;
  function openReciter(i) {
    openR = i;
    $("qa-view-r").style.display = "none"; $("qa-view-s").style.display = "";
    $("qa-r-title").textContent = MF_RECITERS[i].name;
    onlyDl = false; document.querySelectorAll(".qa-chip").forEach((c) => c.classList.toggle("on", c.dataset.f === "all"));
    drawSurahs("");
  }
  let onlyDl = false;
  const active = {}; // "r:s" -> { ctrl, pct }
  const SPIN = "<span class='qa-spin' aria-hidden='true'></span>";
  function dlCount(ri) { const x = dl()[MF_RECITERS[ri].name] || {}; return Object.keys(x).length; }
  function drawSurahs(f) {
    const box = $("qa-surahs"); box.innerHTML = "";
    const st = dl(), key = MF_RECITERS[openR].name;
    const sum = $("qa-r-sum"); if (sum) sum.textContent = dlCount(openR) ? "المنزّل على جهازك: " + ar(dlCount(openR)) + " من ١١٤ سورة" : "لم تُنزَّل أي سورة بعد";
    let shown = 0;
    MF_SURAHS.forEach((n, i) => {
      const s = i + 1;
      const sf = (f || "").trim();
      if (sf && !n.includes(sf) && String(s) !== sf && ar(s) !== sf) return;
      const got = (st[key] || {})[s];
      if (onlyDl && !got) return;
      shown++;
      const row = document.createElement("div"); row.className = "qa-srow"; row.dataset.s = s;
      row.innerHTML = "<span class='qa-snum'><b>" + ar(s) + "</b></span>" +
        "<span class='qa-sinfo'><span class='qa-sname'>سورة " + n + " <i class='mk-b mk-" + (mfSurahType(s)==='مدنية'?'md':'mk') + "'>" + mfSurahType(s) + "</i></span><span class='qa-ssub'></span></span>" +
        "<button class='qa-sdl' type='button'></button>" +
        "<button class='qa-splay' type='button' aria-label='تشغيل سورة " + n + "'><i data-icon='play'></i></button>";
      row.querySelector(".qa-splay").onclick = () => playSurah(openR, s, true, 0);
      row.querySelector(".qa-sdl").onclick = () => dlClick(openR, s);
      box.appendChild(row);
      paintRow(row);
    });
    if (!shown) { const e = document.createElement("p"); e.className = "qa-empty"; e.textContent = onlyDl ? "لا توجد سور منزّلة لهذا القارئ." : "لا توجد نتائج."; box.appendChild(e); }
    if (window.mfIcons) mfIcons();
  }
  // يحدّث مظهر صف واحد: حالة التنزيل والتشغيل
  function paintRow(row) {
    if (!row) return;
    const s = +row.dataset.s, ri = openR, key = MF_RECITERS[ri].name, got = (dl()[key] || {})[s];
    const ac = active[ri + ":" + s], btn = row.querySelector(".qa-sdl"), sub = row.querySelector(".qa-ssub");
    const isCur = cur && cur.r === ri && cur.s === s;
    row.classList.toggle("is-cur", !!isCur);
    row.classList.toggle("is-loading", !!isCur && loading);
    row.classList.toggle("is-playing", !!isCur && !audio.paused && !loading);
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
  const rowOf = (s) => document.querySelector(".qa-srow[data-s='" + s + "']");
  const repaintAll = () => document.querySelectorAll(".qa-srow").forEach(paintRow);
  async function dlClick(ri, s) {
    const k = ri + ":" + s;
    if (active[k]) { active[k].ctrl.abort(); return; }
    const key = MF_RECITERS[ri].name;
    if ((dl()[key] || {})[s]) {
      const ok = await mfUI.confirm("حذف سورة " + MF_SURAHS[s - 1] + " من التنزيلات؟ ستحتاج إلى الإنترنت لسماعها بعد ذلك.", { okText: "حذف", danger: true });
      if (ok) { await storeDel(url(ri, s)); const st = dl(); if (st[key]) delete st[key][s]; setDl(st); if (ri === openR) drawSurahs($("qa-s-search").value); }
      return;
    }
    downloadSurah(ri, s);
  }
  async function downloadSurah(ri, s) {
    const u = url(ri, s), k = ri + ":" + s, ctrl = new AbortController();
    active[k] = { ctrl, pct: 0 }; paintRow(rowOf(s));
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
          if (pc !== last) { last = pc; active[k].pct = pc; if (ri === openR) paintRow(rowOf(s)); }
        }
        blob = new Blob(parts, { type: "audio/mpeg" });
      } else blob = await resp.blob();
      await storePut(u, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
      const st = dl(); const key = MF_RECITERS[ri].name; st[key] = st[key] || {}; st[key][s] = 1; setDl(st);
      delete active[k];
      if (mfUI.toast) mfUI.toast("اكتمل تنزيل سورة " + MF_SURAHS[s - 1]);
    } catch (e) {
      delete active[k];
      if (mfUI.toast) mfUI.toast(e && e.name === "AbortError" ? "أُلغي التنزيل" : "تعذّر التنزيل. تحقق من الاتصال بالإنترنت ومن المساحة المتاحة.");
    }
    if (ri === openR) { paintRow(rowOf(s)); const sum = $("qa-r-sum"); if (sum) drawSurahs($("qa-s-search").value); }
  }
  // ---------- التشغيل ----------
  let playTok = 0, loading = false;
  function setLoading(v) { loading = v; const pl = $("qa-player"); if (pl) pl.classList.toggle("is-loading", v); const pb = $("qa-play"); if (pb) pb.innerHTML = v ? SPIN : "<i data-icon='" + (audio.paused ? "play" : "pause") + "'></i>"; if (window.mfIcons) mfIcons(pl); repaintAll(); }
  function playSurah(ri, s, continuous, pos) {
    cur = { r: ri, s }; cont = continuous !== false;
    const u = url(ri, s), tok = ++playTok;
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
      navigator.mediaSession.metadata = new MediaMetadata({ title: "سورة " + MF_SURAHS[s - 1], artist: MF_RECITERS[ri].name, album: "مِرفاق — المصحف الصوتي" });
      navigator.mediaSession.setActionHandler("play", () => audio.play());
      navigator.mediaSession.setActionHandler("pause", () => audio.pause());
      navigator.mediaSession.setActionHandler("previoustrack", () => playSurah(ri, Math.max(1, s - 1), cont, 0));
      navigator.mediaSession.setActionHandler("nexttrack", () => playSurah(ri, Math.min(114, s + 1), cont, 0));
    }
  }
  function showPlayer() {
    $("qa-player").style.display = "";
    $("qa-pl-title").textContent = "سورة " + MF_SURAHS[cur.s - 1];
    $("qa-pl-sub").textContent = MF_RECITERS[cur.r].name;
  }
  function saveResume(t) { if (cur) localStorage.setItem(RESUME, JSON.stringify({ r: cur.r, s: cur.s, t: Math.floor(t || audio.currentTime || 0) })); }
  audio.addEventListener("playing", () => { say(""); setLoading(false); });
  audio.addEventListener("canplay", () => { if (!audio.paused) setLoading(false); });
  audio.addEventListener("pause", () => repaintAll());
  audio.addEventListener("progress", () => { try { const e = audio.buffered.length ? audio.buffered.end(audio.buffered.length - 1) : 0, d = audio.duration || 0; const bf = $("qa-buf"); if (bf && d) bf.style.width = Math.min(100, e / d * 100) + "%"; } catch (x) {} });
  audio.addEventListener("waiting", () => { say("جارٍ التحميل…"); setLoading(true); });
  audio.addEventListener("error", () => { setLoading(false); say(navigator.onLine === false ? "لا يوجد اتصال بالإنترنت. نزّل السورة لتستمع إليها دون اتصال." : "تعذّر تشغيل هذه السورة. تحقق من الاتصال ثم أعد المحاولة."); });
  audio.addEventListener("ended", () => { if (cur && cont && cur.s < 114) playSurah(cur.r, cur.s + 1, true, 0); });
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
    drawReciters("");
    $("qa-r-search").addEventListener("input", (e) => drawReciters(e.target.value));
    document.querySelectorAll(".qa-chip").forEach((c) => c.onclick = () => { onlyDl = c.dataset.f === "dl"; document.querySelectorAll(".qa-chip").forEach((x) => x.classList.toggle("on", x === c)); drawSurahs($("qa-s-search").value); });
    $("qa-s-search").addEventListener("input", (e) => drawSurahs(e.target.value));
    $("qa-back").onclick = () => { $("qa-view-s").style.display = "none"; $("qa-view-r").style.display = ""; };
    $("qa-play").onclick = () => audio.paused ? audio.play() : audio.pause();
    audio.addEventListener("play", () => { if (!loading) $("qa-play").innerHTML = "<i data-icon='pause'></i>"; if (window.mfIcons) mfIcons(); repaintAll(); });
    audio.addEventListener("pause", () => { if (!loading) $("qa-play").innerHTML = "<i data-icon='play'></i>"; if (window.mfIcons) mfIcons(); });
    $("qa-prev").onclick = () => cur && playSurah(cur.r, Math.max(1, cur.s - 1), cont, 0);
    $("qa-next").onclick = () => cur && playSurah(cur.r, Math.min(114, cur.s + 1), cont, 0);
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
      if (r) {
        const b = $("qa-resume"); b.style.display = "";
        b.textContent = "أكمل: سورة " + MF_SURAHS[r.s - 1] + " · " + MF_RECITERS[r.r].name;
        b.onclick = () => playSurah(r.r, r.s, true, r.t);
      }
    } catch (e) {}
    // فتح مباشر على قارئ من الرئيسية؟ hash #r=INDEX&s=N
    const h = location.hash.match(/r=(\d+)/);
    if (h) openReciter(Math.min(MF_RECITERS.length - 1, +h[1]));
  });
})();
