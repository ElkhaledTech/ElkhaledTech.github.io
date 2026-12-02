/* مِرفاق — المصحف: صفحات + تلاوة (v4.3) */
(function () {
  const $ = (i) => document.getElementById(i);
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const arN = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  let AY = null, PAGES = null, JUZP = null, GLB = null, BAS = "";
  const MARK = "mirfaq.quranMark", REC = "mirfaq.quranReciter", SPD = "mirfaq.quranSpeed", READMODE = "mirfaq.quranReadMode", ADL = "mirfaq.quranAudio";
  const RECITERS = [
    { id: "ar.alafasy", bit: 128, name: "مشاري راشد العفاسي" },
    { id: "ar.abdulbasitmurattal", bit: 192, name: "عبد الباسط عبد الصمد (مرتل)" },
    { id: "ar.husary", bit: 128, name: "محمود خليل الحصري" }
  ];
  const JUZ_NAMES = []; // أسماء الأجزاء (السابعة والثلاثون)
  function mfGetText(u){return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open("GET",u);x.onload=function(){(x.status===200||x.status===0)&&x.responseText?res(x.responseText):rej(new Error("load "+u))};x.onerror=rej;x.send()})}
  function load() {
    if (AY) return Promise.resolve();
    return Promise.all([
      mfGetText("data/quran-uthmani.txt"),
      mfGetText("data/quran-pages.json").then(JSON.parse)
    ]).then(([t, pj]) => {
      AY = []; GLB = [];
      t.split("\n").forEach((l) => { const m = l.match(/^(\d+)\|(\d+)\|(.*)$/); if (m) { (AY[+m[1]] = AY[+m[1]] || [])[+m[2]] = m[3]; } });
      let g = 0;
      for (let s = 1; s <= 114; s++) { GLB[s] = g; g += AY[s].length - 1; }
      BAS = AY[1][1]; PAGES = pj.s; JUZP = pj.j;
    });
  }
  const reciter = () => { try { return JSON.parse(localStorage.getItem(REC)) || RECITERS[0]; } catch (e) { return RECITERS[0]; } };
  const dlState = () => { try { return JSON.parse(localStorage.getItem(ADL) || "{}"); } catch (e) { return {}; } };
  // ---------- بناء صفحة ----------
  let cur = 1, sel = null; // sel = {s,a}
  function ayahAt(s, a) { let t = AY[s][a]; if (a === 1 && s !== 1 && s !== 9 && t.startsWith(BAS)) t = t.slice(BAS.length).trim(); return t; }
  function pageRange(p) {
    const [s1, a1] = PAGES[p];
    const [s2, a2] = p < 604 ? PAGES[p + 1] : [115, 1];
    const out = [];
    let s = s1, a = a1;
    while (s < s2 || (s === s2 && a < a2)) {
      out.push([s, a]);
      a++;
      if (a >= AY[s].length) { s++; a = 1; }
      if (s > 114) break;
    }
    return out;
  }
  // ---------- إعدادات العرض ----------
  const VK = "mirfaq.quranView";
  const V = Object.assign({ mode: "pages", swipe: 1, tap: 0, btns: 1, slider: 1, fs: 26, lh: 2.25, al: "right" }, (() => { try { return JSON.parse(localStorage.getItem(VK) || "{}"); } catch (e) { return {}; } })());
  const saveV = () => { try { localStorage.setItem(VK, JSON.stringify(V)); } catch (e) {} };
  const boxEl = () => $("mu-page");
  function buildPage(p) {
    const list = pageRange(p), frag = document.createDocumentFragment();
    let lastS = 0;
    list.forEach(([s, a]) => {
      if (a === 1) {
        const h = document.createElement("div"); h.className = "mu-surah-h";
        h.innerHTML = "<div class='mu-sh'><span class='mu-sh-l'></span><div class='mu-sh-c'><b>سورة " + MF_SURAHS[s - 1] + "</b><small>" + mfSurahType(s) + " · عدد آياتها " + ar(AY[s].length - 1) + "</small></div><span class='mu-sh-l'></span></div>";
        frag.appendChild(h);
        if (s !== 1 && s !== 9) { const b = document.createElement("div"); b.className = "mu-basmala"; b.textContent = BAS; frag.appendChild(b); }
      }
      lastS = s;
      const sp = document.createElement("span"); sp.className = "q-ay mu-ay"; sp.id = "a" + s + "_" + a;
      sp.dataset.s = s; sp.dataset.a = a;
      sp.appendChild(document.createTextNode(ayahAt(s, a) + " "));
      const e = document.createElement("span"); e.className = "q-end"; e.textContent = ar(a);
      sp.appendChild(e); sp.appendChild(document.createTextNode(" "));
      if (sel && sel.s === s && sel.a === a) sp.classList.add("marked");
      frag.appendChild(sp);
    });
    return { frag, lastS: lastS || (PAGES[p] || [1])[0] };
  }
  function lastSurahOf(p) { const l = pageRange(p); return l.length ? l[l.length - 1][0] : 1; }
  let hashT = 0;
  function chrome() {
    const pg = $("mu-prog"); if (pg) pg.style.width = (cur / 604 * 100).toFixed(2) + "%";
    $("mu-foot").textContent = "الجزء " + ar(JUZP[cur]) + " · صفحة " + ar(cur) + " من ٦٠٤";
    const sl = $("mu-slider"); if (sl && +sl.value !== cur) sl.value = cur;
    const sh = $("mu-head-title"); if (sh) sh.textContent = "سورة " + MF_SURAHS[lastSurahOf(cur) - 1];
    clearTimeout(hashT); hashT = setTimeout(() => { try { history.replaceState("", "", "#p=" + cur); } catch (e) {} }, 250);
    const pl = $("mu-ctl-t"); if (pl && pl.lastChild) pl.lastChild.textContent = V.mode === "cont" ? " صفحة " + ar(cur) + " · الجزء " + ar(JUZP[cur]) + " · انتقال" : " الانتقال: سورة · جزء · صفحة · آية";
    updateDlBadge();
  }
  // ---------- التمرير المتصل (عرض كسول للصفحات) ----------
  let cont = null;
  const EST = () => Math.round(V.fs * V.lh * 15.5 + 70);
  function renderCP(p) {
    if (!cont || p < 1 || p > 604) return;
    const el = cont.els[p]; if (el.dataset.r === "1") return;
    el.dataset.r = "1"; el.style.height = "";
    const n = document.createElement("div"); n.className = "mu-cp-n"; n.textContent = "صفحة " + ar(p);
    el.appendChild(n); el.appendChild(buildPage(p).frag);
    el.style.minHeight = "";
  }
  function unrenderCP(el) {
    if (el.dataset.r !== "1") return;
    if (document.querySelector(".q-ay.playing") && el.querySelector(".q-ay.playing")) return;
    el.style.height = el.offsetHeight + "px"; el.dataset.r = ""; el.innerHTML = "";
  }
  function setupCont() {
    teardownCont();
    const box = boxEl(); box.innerHTML = ""; box.classList.add("mu-cont");
    const els = [null], frag = document.createDocumentFragment(), h = EST();
    for (let p = 1; p <= 604; p++) { const d = document.createElement("div"); d.className = "mu-cp"; d.dataset.p = p; d.style.height = h + "px"; els.push(d); frag.appendChild(d); }
    box.appendChild(frag);
    const near = new IntersectionObserver((es) => es.forEach((e) => { const el = e.target; if (e.isIntersecting) renderCP(+el.dataset.p); else unrenderCP(el); }), { rootMargin: "1800px 0px 1800px 0px" });
    const mid = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !cont.jump) { const p = +e.target.dataset.p; if (p !== cur) { cur = p; chrome(); } } }), { rootMargin: "-50% 0px -49% 0px" });
    for (let p = 1; p <= 604; p++) { near.observe(els[p]); mid.observe(els[p]); }
    cont = { els, near, mid, jump: false };
  }
  function teardownCont() { if (cont) { cont.near.disconnect(); cont.mid.disconnect(); cont = null; } const b = boxEl(); if (b) b.classList.remove("mu-cont"); }
  function goCont(p, focus) {
    if (!cont) setupCont();
    cur = p; cont.jump = true;
    renderCP(p - 1); renderCP(p); renderCP(p + 1);
    const el = cont.els[p];
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
    if (focus) { const t = $("a" + focus.s + "_" + focus.a); if (t) t.scrollIntoView({ block: "center" }); }
    setTimeout(() => { if (cont) cont.jump = false; chrome(); }, 350);
    chrome();
  }
  function render(p, focus) {
    p = Math.max(1, Math.min(604, p));
    if (V.mode === "cont") { goCont(p, focus); return; }
    if (cont) teardownCont();
    cur = p;
    const box = boxEl(); box.innerHTML = "";
    box.appendChild(buildPage(cur).frag);
    chrome();
    window.scrollTo(0, 0);
    if (focus) { const el = $("a" + focus.s + "_" + focus.a); if (el) el.scrollIntoView({ block: "center" }); }
  }
  const pageOf = (s, a) => { for (let p = 604; p >= 1; p--) { const [ps, pa] = PAGES[p]; if (ps < s || (ps === s && pa <= a)) return p; } return 1; };
  // ---------- العلامة ----------
  const mark = () => { try { return JSON.parse(localStorage.getItem(MARK) || "null"); } catch (e) { return null; } };
  // ---------- التلاوة ----------
  const audio = new Audio(); audio.preload = "auto";
  let playing = null, repeatLeft = 0, autoNext = false;
  audio.addEventListener("error", () => { if (playing && mfUI.toast) mfUI.toast(navigator.onLine === false ? "لا يوجد اتصال بالإنترنت. تعذّر تشغيل التلاوة." : "تعذّر تشغيل التلاوة. تحقق من الاتصال ثم أعد المحاولة."); });
  const audioUrl = (s, a) => { const r = reciter(); return "https://cdn.islamic.network/quran/audio/" + r.bit + "/" + r.id + "/" + (GLB[s] + a) + ".mp3"; };
  function hi(s, a) {
    const old = document.querySelector(".q-ay.playing"); if (old) old.classList.remove("playing");
    const el = $("a" + s + "_" + a);
    if (!el) { if (V.mode === "cont" && cont) renderCP(pageOf(s, a)); else render(pageOf(s, a)); if (!$("a" + s + "_" + a)) return; return hi(s, a); }
    el.classList.add("playing"); el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function showPlayer(s, a) {
    $("mu-player").style.display = "";
    $("mu-pl-title").textContent = "سورة " + MF_SURAHS[s - 1] + " · آية " + ar(a) + " · " + reciter().name;
  }
  function playAyah(s, a, continuous, repeat) {
    autoNext = !!continuous; repeatLeft = repeat || 0;
    playing = { s, a };
    const r = reciter(), url = audioUrl(s, a), g = GLB[s] + a;
    const setSrc = (blobUrl) => { audio.src = blobUrl; audio.playbackRate = +(localStorage.getItem(SPD) || 1); audio.play().catch(() => {}); };
    if (window.caches) {
      caches.open("mirfaq-audio").then((c) => c.match(audioUrlKey(r.id, g)).then((m) => {
        if (m) m.blob().then((b) => setSrc(URL.createObjectURL(b))); else setSrc(audioUrl(s, a));
      })).catch(() => setSrc(audioUrl(s, a)));
    } else setSrc(audioUrl(s, a));
    hi(s, a); showPlayer(s, a);
    $("mu-play").innerHTML = "<i data-icon='pause'></i>"; if (window.mfIcons) mfIcons();
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: "سورة " + MF_SURAHS[s - 1] + " — آية " + ar(a), artist: reciter().name, album: "مِرفاق — المصحف" });
      navigator.mediaSession.setActionHandler("play", () => audio.play());
      navigator.mediaSession.setActionHandler("pause", () => audio.pause());
      navigator.mediaSession.setActionHandler("previoustrack", () => stepAyah(-1));
      navigator.mediaSession.setActionHandler("nexttrack", () => stepAyah(1));
    }
  }
  const audioUrlKey = (rid, g) => "https://cdn.islamic.network/quran/audio/" + reciter().bit + "/" + rid + "/" + g + ".mp3";
  function stepAyah(d) {
    if (!playing) return;
    let { s, a } = playing; a += d;
    if (a < 1) { if (s > 1) { s--; a = AY[s].length - 1; } else a = 1; }
    if (a >= AY[s].length) { if (s < 114) { s++; a = 1; } else { stopPlay(); return; } }
    playAyah(s, a, autoNext, repeatLeft);
  }
  function stopPlay() { audio.pause(); playing = null; autoNext = false; const el = document.querySelector(".q-ay.playing"); if (el) el.classList.remove("playing"); $("mu-player").style.display = "none"; }
  audio.addEventListener("ended", () => {
    if (!playing) return;
    if (repeatLeft > 0) { repeatLeft--; playAyah(playing.s, playing.a, autoNext, repeatLeft); return; }
    if (autoNext) stepAyah(1); else stopPlay();
  });
  // ---------- تنزيل سورة ----------
  function updateDlBadge() {
    const st = dlState(), r = reciter();
    const curSurahs = {}; pageRange(cur).forEach(([s]) => curSurahs[s] = 1);
    const all = Object.keys(curSurahs).every((s) => (st[r.id] || {})[s]);
    const b = $("mu-dl"); if (b) b.innerHTML = "<i data-icon='" + (all ? "check" : "download") + "'></i>";
    if (window.mfIcons) mfIcons();
  }
  async function downloadSurah() {
    const st = dlState(), r = reciter();
    const list = pageRange(cur); const surahs = [...new Set(list.map(([s]) => s))];
    const s = surahs[0];
    if (!window.caches) { mfUI.alert("التنزيل للاستماع دون اتصال غير مدعوم في هذا المتصفح."); return; }
    if (mfUI.toast) mfUI.toast("جارٍ تنزيل سورة " + MF_SURAHS[s - 1] + "…");
    const c = await caches.open("mirfaq-audio");
    let ok = 0;
    for (let a = 1; a < AY[s].length; a++) {
      const u = audioUrlKey(r.id, GLB[s] + a);
      try { if (!(await c.match(u))) { const resp = await fetch(u); if (resp.ok) await c.put(u, resp); ok++; } else ok++; } catch (e) { break; }
    }
    if (ok >= AY[s].length - 1) { st[r.id] = st[r.id] || {}; st[r.id][s] = 1; localStorage.setItem(ADL, JSON.stringify(st)); if (mfUI.toast) mfUI.toast("اكتمل تنزيل سورة " + MF_SURAHS[s - 1]); }
    else if (mfUI.toast) mfUI.toast("تعذر اكتمال التنزيل — تحقق من الاتصال");
    updateDlBadge();
  }
  // ---------- ورقة إجراءات الآية ----------
  function openSheet(s, a) {
    sel = { s, a };
    $("mu-ctl").classList.remove("open");
    const old = document.querySelector(".q-ay.marked"); if (old) old.classList.remove("marked");
    const el = $("a" + s + "_" + a); if (el) el.classList.add("marked");
    const sh = $("mu-sheet");
    $("mu-sheet-t").textContent = "سورة " + MF_SURAHS[s - 1] + " · آية " + ar(a);
    sh.classList.add("open");
    $("mu-sh-listen").onclick = () => { closeSheet(); playAyah(s, a, true, +($("mu-rep")||{}).value || 0); };
    $("mu-sh-copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(ayahAt(s, a) + " ﴿" + ar(a) + "﴾ — سورة " + MF_SURAHS[s - 1]); if (mfUI.toast) mfUI.toast("نُسخت الآية"); closeSheet(); };
    $("mu-sh-mark").onclick = () => { localStorage.setItem(MARK, JSON.stringify({ s, a, p: cur })); if (mfUI.toast) mfUI.toast("حُفظت العلامة"); closeSheet(); };
    $("mu-sh-tafsir").onclick = () => { closeSheet(); location.href = "tafsir.html#s=" + s + "&a=" + a; };
  }
  const closeSheet = () => $("mu-sheet").classList.remove("open");
  // ---------- وضع القراءة ----------
  let hideT = null;
  function applyReadMode(on) {
    document.body.classList.toggle("mu-reading", on);
    localStorage.setItem(READMODE, on ? "1" : "0");
    const b = $("mu-readmode"); if (b) b.classList.toggle("on", on);
  }
  function poke() {
    if (!document.body.classList.contains("mu-reading")) return;
    document.body.classList.remove("mu-chrome-off");
    clearTimeout(hideT); hideT = setTimeout(() => document.body.classList.add("mu-chrome-off"), 3000);
  }
  // ---------- إقلاع ----------
  document.addEventListener("DOMContentLoaded", () => {
    load().then(() => {
      // منتقي القارئ
      const selR = $("mu-reciter"); RECITERS.forEach((r) => { const o = document.createElement("option"); o.value = r.id; o.textContent = r.name; selR.appendChild(o); });
      selR.value = reciter().id;
      selR.onchange = () => { const r = RECITERS.find((x) => x.id === selR.value); localStorage.setItem(REC, JSON.stringify(r)); updateDlBadge(); };
      // سرعة وتكرار
      $("mu-speed").value = localStorage.getItem(SPD) || "1";
      $("mu-speed").onchange = (e) => { localStorage.setItem(SPD, e.target.value); audio.playbackRate = +e.target.value; };
      // أزرار المشغل
      $("mu-play").onclick = () => { if (!playing) { const [s, a] = PAGES[cur]; playAyah(s, a, true, +($("mu-rep")||{}).value || 0); } else if (audio.paused) { audio.play(); } else { audio.pause(); } };
      $("mu-stop").onclick = stopPlay;
      $("mu-prev").onclick = () => stepAyah(-1);
      $("mu-next").onclick = () => stepAyah(1);
      audio.addEventListener("play", () => { $("mu-play").innerHTML = "<i data-icon='pause'></i>"; if (window.mfIcons) mfIcons(); });
      audio.addEventListener("pause", () => { $("mu-play").innerHTML = "<i data-icon='play'></i>"; if (window.mfIcons) mfIcons(); });
      // تنقّل الصفحات
      $("mu-pgprev").onclick = () => render(cur + 1);
      $("mu-pgnext").onclick = () => render(cur - 1);
      let tx = 0;
      const pg = $("mu-page");
      pg.addEventListener("touchstart", (e) => tx = e.touches[0].clientX, { passive: true });
      pg.addEventListener("touchend", (e) => { if (!V.swipe || V.mode === "cont") return; const dx = e.changedTouches[0].clientX - tx; if (dx > 70) render(cur + 1); else if (dx < -70) render(cur - 1); }, { passive: true });
      // اختيار آية
      pg.addEventListener("click", (e) => {
        const sp = e.target.closest && e.target.closest(".mu-ay");
        if (sp) { openSheet(+sp.dataset.s, +sp.dataset.a); poke(); return; }
        poke();
      });
      $("mu-sheet-x").onclick = closeSheet;
      // شريط التحكم
      $("mu-ctl-t").onclick = () => $("mu-ctl").classList.toggle("open");
      const ss = $("mu-j-surah"); MF_SURAHS.forEach((n, i) => { const o = document.createElement("option"); o.value = i + 1; o.textContent = (i + 1) + ". " + n + " (" + mfSurahType(i + 1) + ")"; ss.appendChild(o); });
      const js2 = $("mu-j-juz"); for (let j = 1; j <= 30; j++) { const o = document.createElement("option"); o.value = j; o.textContent = "الجزء " + ar(j); js2.appendChild(o); }
      let tab = "surah";
      document.querySelectorAll(".mu-seg button").forEach((b) => b.onclick = () => {
        tab = b.dataset.t;
        document.querySelectorAll(".mu-seg button").forEach((x) => x.classList.toggle("on", x === b));
        document.querySelectorAll(".mu-ctl-row").forEach((r) => r.style.display = r.dataset.p === tab ? "" : "none");
      });
      $("mu-j-go").onclick = () => {
        if (tab === "surah") render(pageOf(+ss.value, 1));
        else if (tab === "juz") render(JUZP.indexOf(+js2.value));
        else if (tab === "page") { const v = +$("mu-j-page").value; if (v >= 1 && v <= 604) render(v); }
        else { const m = ($("mu-j-ayah").value || "").match(/(\d+)\s*[:：]\s*(\d+)/); if (m && AY[+m[1]] && AY[+m[1]][+m[2]]) render(pageOf(+m[1], +m[2]), { s: +m[1], a: +m[2] }); }
        $("mu-ctl").classList.remove("open");
      };
      // ---------- خيارات القراءة ----------
      const opt = $("mu-opt"), box0 = boxEl();
      function applyView(rebuild) {
        box0.style.setProperty("--mu-fs", V.fs + "px"); box0.style.setProperty("--mu-lh", V.lh);
        const B = document.body.classList;
        B.toggle("mu-al-just", V.al === "just"); B.toggle("mu-al-ayah", V.al === "ayah");
        B.toggle("mu-m-cont", V.mode === "cont");
        $("mu-pgprev").style.display = $("mu-pgnext").style.display = V.btns ? "" : "none";
        $("mu-slrow").style.display = V.slider ? "" : "none";
        const tz = V.tap && V.mode === "pages" ? "block" : "none"; $("mu-tz-r").style.display = $("mu-tz-l").style.display = tz;
        $("mu-og-nav").classList.toggle("sub", V.mode === "cont");
        opt.querySelectorAll(".mu-chips").forEach((c) => c.querySelectorAll("button").forEach((b) => b.classList.toggle("on", String(V[c.dataset.k]) === b.dataset.v)));
        opt.querySelectorAll("input[type=checkbox]").forEach((c) => c.checked = !!V[c.dataset.k]);
        $("mu-fs").value = V.fs;
        if (rebuild) render(cur);
      }
      opt.querySelectorAll(".mu-chips button").forEach((b) => b.onclick = () => {
        const k = b.parentNode.dataset.k, was = V[k];
        V[k] = k === "lh" ? +b.dataset.v : b.dataset.v; saveV();
        applyView(k === "mode" && was !== V[k]);
        if (k === "mode" && cont === null && V.mode === "pages") window.scrollTo(0, 0);
      });
      opt.querySelectorAll("input[type=checkbox]").forEach((c) => c.onchange = () => { V[c.dataset.k] = c.checked ? 1 : 0; saveV(); applyView(); });
      $("mu-fs").oninput = (e) => { V.fs = +e.target.value; box0.style.setProperty("--mu-fs", V.fs + "px"); };
      $("mu-fs").onchange = () => { saveV(); if (V.mode === "cont") { const c = cur; render(c); } };
      $("mu-fs-m").onclick = () => { V.fs = Math.max(20, V.fs - 2); saveV(); applyView(V.mode === "cont"); };
      $("mu-fs-p").onclick = () => { V.fs = Math.min(44, V.fs + 2); saveV(); applyView(V.mode === "cont"); };
      $("mu-opts").onclick = $("mu-fab-o").onclick = () => opt.classList.add("open");
      $("mu-opt-x").onclick = () => opt.classList.remove("open");
      opt.addEventListener("click", (e) => { if (e.target === opt) opt.classList.remove("open"); });
      // شريط الصفحات
      const sl = $("mu-slider");
      sl.oninput = () => { $("mu-foot").textContent = "صفحة " + ar(sl.value) + " من ٦٠٤"; };
      sl.onchange = () => render(+sl.value);
      // مناطق النقر على الحافتين (اليمين: السابقة، اليسار: التالية)
      $("mu-tz-r").onclick = () => render(cur - 1);
      $("mu-tz-l").onclick = () => render(cur + 1);
      // ---------- التمرير التلقائي ----------
      const AK = "mirfaq.quranAuto", LV = [10, 18, 28, 42, 62, 90];
      let alv = +(localStorage.getItem(AK) || 3), au = { run: false, raf: 0, last: 0, acc: 0, touch: false, endT: 0, rt: 0 };
      function autoTick(t) {
        if (!au.run) return;
        const dt = Math.min(64, t - au.last); au.last = t;
        if (!au.touch) {
          au.acc += LV[alv - 1] * dt / 1000;
          const px = Math.floor(au.acc);
          if (px >= 1) {
            au.acc -= px; window.scrollBy(0, px);
            const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            if (end && V.mode === "pages") { if (!au.endT) au.endT = t; else if (t - au.endT > 1500) { au.endT = 0; if (cur < 604) render(cur + 1); else autoPause(); } } else au.endT = 0;
          }
        }
        au.raf = requestAnimationFrame(autoTick);
      }
      function autoSet(run) {
        au.run = run; cancelAnimationFrame(au.raf);
        $("mu-auto-play").innerHTML = "<i data-icon='" + (run ? "pause" : "play") + "'></i>"; if (window.mfIcons) mfIcons();
        if (run) { au.last = performance.now(); au.acc = 0; au.raf = requestAnimationFrame(autoTick); }
      }
      const autoPause = () => autoSet(false);
      function autoOpen(on) {
        $("mu-auto").style.display = on ? "" : "none"; document.body.classList.toggle("mu-autoon", on);
        if (on) { opt.classList.remove("open"); $("mu-ctl").classList.remove("open"); autoSet(true); } else autoSet(false);
      }
      $("mu-autoopen").onclick = $("mu-fab-a").onclick = () => autoOpen(true);
      $("mu-auto-x").onclick = () => autoOpen(false);
      $("mu-auto-play").onclick = () => autoSet(!au.run);
      const spI = $("mu-auto-sp"); spI.value = alv; $("mu-auto-lv").textContent = ar(alv);
      spI.oninput = () => { alv = +spI.value; localStorage.setItem(AK, alv); $("mu-auto-lv").textContent = ar(alv); };
      document.addEventListener("touchstart", (e) => { if (au.run && !(e.target.closest && e.target.closest(".mu-auto"))) { au.touch = true; clearTimeout(au.rt); } }, { passive: true });
      document.addEventListener("touchend", () => { if (au.touch) { clearTimeout(au.rt); au.rt = setTimeout(() => { au.touch = false; }, 1200); } }, { passive: true });
      document.addEventListener("visibilitychange", () => { if (document.hidden && au.run) autoSet(false); });
      applyView(false);
      // وضع القراءة
      $("mu-readmode").onclick = () => { const on = !document.body.classList.contains("mu-reading"); applyReadMode(on); if (on) poke(); };
      if (localStorage.getItem(READMODE) === "1") { applyReadMode(true); poke(); }
      // تنزيل السورة
      $("mu-dl").onclick = downloadSurah;
      // متابعة العلامة
      const mk = mark(); if (mk) { $("mu-resume").style.display = ""; $("mu-resume").textContent = "متابعة: سورة " + MF_SURAHS[mk.s - 1] + " آية " + ar(mk.a); $("mu-resume").onclick = () => render(pageOf(mk.s, mk.a), mk); }
      // فتح من الختمة
      const h = location.hash;
      if (h.includes("wird=1")) {
        try { const k = JSON.parse(localStorage.getItem("mirfaq.khatmah") || "{}"); render(Math.min(604, (k.read || 0) + 1)); } catch (e) { render(1); }
      } else { const m = h.match(/p=(\d+)/); render(m ? +m[1] : 1); }
      document.addEventListener("mousemove", poke); document.addEventListener("touchstart", poke, { passive: true });
    });
  });
})();
