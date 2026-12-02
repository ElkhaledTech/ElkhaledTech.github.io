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
    drawSurahs("");
  }
  function drawSurahs(f) {
    const box = $("qa-surahs"); box.innerHTML = "";
    const st = dl(), key = MF_RECITERS[openR].name;
    MF_SURAHS.forEach((n, i) => {
      const s = i + 1;
      const sf = f.trim();
      if (sf && !n.includes(sf) && String(s) !== sf && ar(s) !== sf) return;
      const row = document.createElement("div"); row.className = "qa-srow";
      const got = (st[key] || {})[s];
      row.innerHTML = "<span class='qa-snum'>" + ar(s) + "</span><span class='qa-sname'>سورة " + n + "</span>" +
        (got ? "<span class='qa-dled' title='مُنزّلة'>✓</span>" : "") +
        "<button class='mu-iconbtn qa-sdl' type='button' aria-label='تنزيل'><i data-icon='download'></i></button>" +
        "<button class='mu-iconbtn qa-splay' type='button' aria-label='تشغيل'><i data-icon='play'></i></button>";
      row.querySelector(".qa-splay").onclick = () => playSurah(openR, s, true, 0);
      row.querySelector(".qa-sdl").onclick = (e) => downloadSurah(openR, s, e.currentTarget);
      box.appendChild(row);
    });
    if (window.mfIcons) mfIcons();
  }
  async function downloadSurah(ri, s, btn) {
    if (!window.caches) { mfUI.alert("التنزيل غير مدعوم هنا."); return; }
    const u = url(ri, s);
    try {
      const c = await caches.open("mirfaq-quran-audio");
      if (!(await c.match(u))) { const resp = await fetch(u); if (!resp.ok) throw 0; await c.put(u, resp); }
      const st = dl(); const key = MF_RECITERS[ri].name; st[key] = st[key] || {}; st[key][s] = 1; setDl(st);
      if (mfUI.toast) mfUI.toast("نُزّلت سورة " + MF_SURAHS[s - 1]); drawSurahs($("qa-s-search").value);
    } catch (e) { if (mfUI.toast) mfUI.toast("تعذر التنزيل — تحقق من الاتصال"); }
  }
  // ---------- التشغيل ----------
  function playSurah(ri, s, continuous, pos) {
    cur = { r: ri, s }; cont = continuous !== false;
    const u = url(ri, s);
    const setSrc = (src) => { audio.src = src; audio.currentTime = pos || 0; audio.play().catch(() => {}); };
    if (window.caches) caches.open("mirfaq-quran-audio").then((c) => c.match(u).then((m) => { if (m) m.blob().then((b) => setSrc(URL.createObjectURL(b))); else setSrc(u); })).catch(() => setSrc(u));
    else setSrc(u);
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
    $("qa-s-search").addEventListener("input", (e) => drawSurahs(e.target.value));
    $("qa-back").onclick = () => { $("qa-view-s").style.display = "none"; $("qa-view-r").style.display = ""; };
    $("qa-play").onclick = () => audio.paused ? audio.play() : audio.pause();
    audio.addEventListener("play", () => { $("qa-play").innerHTML = "<i data-icon='pause'></i>"; if (window.mfIcons) mfIcons(); });
    audio.addEventListener("pause", () => { $("qa-play").innerHTML = "<i data-icon='play'></i>"; if (window.mfIcons) mfIcons(); });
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
