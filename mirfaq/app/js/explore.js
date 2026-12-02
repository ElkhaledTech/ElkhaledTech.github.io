/* استكشف: آية اليوم، ذكر اليوم، متتبع الصلوات، اسم الله اليوم، الختمة، خلفيات، وحالات للمشاركة.
   نصوص الآيات تُقرأ حرفياً من data/quran-uthmani.txt والتفسير من data/tafsir-muyassar.txt (دون تعديل).
   الأحاديث والأذكار مقرونة بمصدرها. كل شيء يعمل دون اتصال. */
(function () {
  const $ = (i) => document.getElementById(i) || document.createElement("div");
  const ar = (x) => String(x).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const AYAT = ["94:5-6","13:28","2:152","65:3","3:139","2:186","40:60","14:7","2:153","9:51","25:74","39:53","3:173","21:87","2:201","16:128","20:14","2:45","3:200","33:56","12:87","57:4","2:255","24:35","9:129","55:13","29:69","7:56","18:10","23:118"];
  const DHIKR = [
    { t: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", s: "متفق عليه: البخاري ومسلم" },
    { t: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", s: "متفق عليه: البخاري ومسلم" },
    { t: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", s: "رواه البخاري ومسلم: «مَن قالها في يومٍ مئةَ مرةٍ حُطَّتْ خطاياه وإن كانت مثلَ زَبَدِ البحر»" },
    { t: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", s: "متفق عليه: البخاري ومسلم" },
    { t: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ", s: "رواه البخاري" },
    { t: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ", s: "رواه الترمذي" },
    { t: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ", s: "رواه أبو داود والنسائي" },
    { t: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي", s: "رواه الترمذي وابن ماجه" },
    { t: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ", s: "رواه أبو داود والترمذي" },
    { t: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", s: "رواه أبو داود والترمذي" },
    { t: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", s: "رواه مسلم: «أحبُّ الكلامِ إلى الله أربع»" },
    { q: "9:129", s: "سورة التوبة، الآية ١٢٩" },
    { q: "21:87", s: "سورة الأنبياء، الآية ٨٧" },
    { q: "2:201", s: "سورة البقرة، الآية ٢٠١" }
  ];
  /* الحالات: آية (q) أو نص مع مصدر (t, s) فوق خلفية */
  const STATUS = [
    { q: "94:5-6", pal: 0 }, { q: "13:28", pal: 1 }, { q: "65:3", pal: 2 },
    { d: 0, pal: 3 }, { q: "2:186", pal: 4 }, { d: 1, pal: 0 },
    { q: "3:139", pal: 1 }, { d: 5, pal: 2 }, { q: "40:60", pal: 3 },
    { d: 7, pal: 4 }, { q: "2:152", pal: 0 }, { d: 3, pal: 1 }
  ];
  let Q = {}, T = {}, SUR = typeof MF_SURAHS !== "undefined" ? MF_SURAHS : [];
  const get = (u) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("GET", u); x.onload = () => ((x.status === 200 || x.status === 0) && x.responseText ? res(x.responseText) : rej()); x.onerror = rej; x.send(); });
  const BAS = () => Q["1:1"];
  function ayahText(ref) {
    const [s, r] = ref.split(":"); const [a, b] = r.split("-").map(Number); const o = [];
    for (let i = a; i <= (b || a); i++) { let v = Q[s + ":" + i]; if (!v) return ""; if (i === 1 && s !== "1" && v.startsWith(BAS())) v = v.slice(BAS().length).trim(); o.push(v); }
    return o.join(" ") ;
  }
  function refLabel(ref) { const [s, r] = ref.split(":"); const [a, b] = r.split("-"); return "سورة " + SUR[+s - 1] + "، الآية " + ar(a) + (b ? "–" + ar(b) : ""); }
  function tafsirText(ref) { const [s, r] = ref.split(":"); const [a, b] = r.split("-").map(Number); const o = []; for (let i = a; i <= (b || a); i++) if (T[s + ":" + i]) o.push(T[s + ":" + i]); return o.join(" "); }
  function dayIndex() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function toast(m) { const t = $("ex-toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), 1800); }
  function copy(txt) { try { if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(() => toast("تم النسخ"), () => toast("تعذّر النسخ")); return; } } catch (e) {} const a = document.createElement("textarea"); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); toast("تم النسخ"); } catch (e) { toast("تعذّر النسخ"); } a.remove(); }

  /* ---------- رسم الحالة ---------- */
  const PAL = [["#0f4a3a","#082a21"],["#14284b","#0a1530"],["#3b2a52","#1a1230"],["#0e4b57","#082a33"],["#4a3a22","#22180c"]];
  const imgCache = {};
  function loadImg(src) { return imgCache[src] || (imgCache[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; })); }
  function wrap(c, text, maxW) { const w = text.split(/\s+/), lines = []; let cur = ""; w.forEach((x) => { const t = cur ? cur + " " + x : x; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = x; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  async function drawStatus(cv, st) {
    const W = 1080, H = 1920, c = cv.getContext("2d");
    const P = PAL[st.pal % PAL.length];
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* زخرفة نجمة ثمانية خفيفة */
    c.save(); c.strokeStyle = "rgba(231,207,143,.10)"; c.lineWidth = 2;
    const S = 180;
    for (let y = -S; y < H + S; y += S) for (let x = -S; x < W + S; x += S) { const cx = x + ((y / S) % 2 ? S / 2 : 0), r = S * 0.46;
      for (let k = 0; k < 2; k++) { c.save(); c.translate(cx, y); c.rotate(k * Math.PI / 4); c.strokeRect(-r / 1.4, -r / 1.4, r * 1.4, r * 1.4); c.restore(); } }
    c.restore();
    const rg = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,0,.35)"); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(231,207,143,.85)"; c.lineWidth = 4; c.strokeRect(54, 54, W - 108, H - 108);
    c.strokeStyle = "rgba(231,207,143,.4)"; c.lineWidth = 2; c.strokeRect(74, 74, W - 148, H - 148);
    const lg = await loadImg("Mirfaq.png");
    if (lg) { const R = 92, cx0 = W / 2, cy0 = 250; c.save(); c.beginPath(); c.arc(cx0, cy0, R, 0, Math.PI * 2); c.clip(); c.drawImage(lg, cx0 - R, cy0 - R, R * 2, R * 2); c.restore();
      c.strokeStyle = "rgba(231,207,143,.9)"; c.lineWidth = 4; c.beginPath(); c.arc(cx0, cy0, R + 6, 0, Math.PI * 2); c.stroke(); }
    c.direction = "rtl"; c.textAlign = "center"; c.textBaseline = "alphabetic";
    const isQ = !!st.text_q; const body = st.body, src = st.src;
    let fs = isQ ? 74 : 66; const fam = isQ ? "'Amiri Quran','Amiri',serif" : "'Amiri','Amiri Quran',serif";
    let lines;
    for (;;) { c.font = fs + "px " + fam; lines = wrap(c, body, W - 260); if (lines.length * fs * 1.95 < 1000 || fs <= 40) break; fs -= 4; }
    const lh = fs * 1.95, total = lines.length * lh, y0 = (H - total) / 2 + fs * 0.4;
    c.fillStyle = "#f6ecd0"; lines.forEach((l, i) => c.fillText(l, W / 2, y0 + i * lh));
    c.fillStyle = "#e7cf8f"; c.font = "700 44px 'Amiri','Noto Naskh Arabic',serif";
    const sl = wrap(c, src, W - 280); sl.forEach((l, i) => c.fillText(l, W / 2, y0 + total + 40 + i * 62));
    c.strokeStyle = "rgba(231,207,143,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 120, H - 190); c.lineTo(W / 2 + 120, H - 190); c.stroke();
    c.fillStyle = "rgba(231,207,143,.85)"; c.font = "600 42px 'Amiri',serif"; c.fillText("مِرفاق", W / 2, H - 120);
  }
  function resolve(st) {
    if (st.q) return { text_q: true, body: "\uFD3F" + ayahText(st.q) + "\uFD3E", src: refLabel(st.q), pal: st.pal };
    const d = DHIKR[st.d]; if (d.q) return { text_q: true, body: ayahText(d.q), src: d.s, pal: st.pal };
    return { text_q: false, body: d.t, src: d.s, pal: st.pal };
  }
  function blobOf(cv, mime) { return new Promise((r) => cv.toBlob(r, mime || "image/png", 0.92)); }
  async function shareBlob(b, name) {
    const f = new File([b], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    saveBlob(b, name);
  }
  function saveBlob(b, name) {
    try {
      if (window.MirfaqAndroid && MirfaqAndroid.isNative && MirfaqAndroid.isNative() && MirfaqAndroid.saveImage) {
        const r = new FileReader();
        r.onload = () => { let res = ""; try { res = MirfaqAndroid.saveImage(String(r.result).split(",")[1], name, b.type || "image/png"); } catch (e) { res = "err"; }
          toast(res === "ok" ? "تم الحفظ في معرض الهاتف ضمن مجلد Mirfaq" : res === "perm" ? "امنح إذن التخزين ثم أعد المحاولة" : "تعذّر الحفظ"); };
        r.readAsDataURL(b); return;
      }
    } catch (e) {}
    saveBlobWeb(b, name);
  }
  function saveBlobWeb(b, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast("تم الحفظ في التنزيلات"); }

  /* ---------- النافذة ---------- */
  let cur = null;
  async function openStatus(st, title) {
    cur = { kind: "st", st };
    $("ex-mname").textContent = title; $("ex-m-set").style.display = "none"; $("ex-modal").hidden = false;
    const cv = $("ex-cv"); cv.width = 1080; cv.height = 1920; await drawStatus(cv, st);
  }
  async function openWp(w, online) {
    cur = { kind: "wp", w, online: !!online };
    $("ex-mname").textContent = w.name; $("ex-m-set").style.display = online ? "none" : ""; $("ex-modal").hidden = false;
    const cv = $("ex-cv"); let im = null;
    if (online) {
      try { const r = await fetch(MF_WP_ONLINE_BASE + w.id + ".webp"); const bl = await r.blob(); im = await createImageBitmap(bl); } catch (e) { im = null; }
      if (!im) { toast("يلزم اتصال بالإنترنت لتحميل هذه الخلفية"); closeM(); return; }
    } else im = await loadImg("wp/" + w.id + ".webp");
    cv.width = 1080; cv.height = 2340;
    const c = cv.getContext("2d"); if (im) c.drawImage(im, 0, 0, 1080, 2340);
    cv.parentNode.style.aspectRatio = "1080/2340";
  }
  function closeM() { $("ex-modal").hidden = true; $("ex-cv").parentNode.style.aspectRatio = ""; }

  function tiles() {
    const wp = $("ex-wp"); wp.innerHTML = "";
    (typeof MF_WALLPAPERS !== "undefined" ? MF_WALLPAPERS : []).forEach((w) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "ex-tile"; b.setAttribute("aria-label", w.name);
      b.innerHTML = '<span class="ex-img"><img loading="lazy" alt="" src="wp/thumbs/' + w.id + '.webp"></span><span></span>'; b.lastChild.textContent = w.name;
      b.onclick = () => openWp(w); wp.appendChild(b);
    });
    const on = $("ex-wp-on"); on.innerHTML = "";
    (typeof MF_WALLPAPERS_ONLINE !== "undefined" ? MF_WALLPAPERS_ONLINE : []).forEach((w) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "ex-tile"; b.setAttribute("aria-label", w.name);
      b.innerHTML = '<span class="ex-img"><img loading="lazy" alt="" src="' + MF_WP_ONLINE_BASE + 'thumbs/' + w.id + '.webp"></span><span></span>'; b.lastChild.textContent = w.name;
      b.firstChild.firstChild.onerror = function () { this.style.display = "none"; };
      b.onclick = () => openWp(w, true); on.appendChild(b);
    });
    const sr = $("ex-st"); sr.innerHTML = "";
    STATUS.forEach((s0, i) => {
      const st = resolve(s0); const b = document.createElement("button"); b.type = "button"; b.className = "ex-tile";
      const cv = document.createElement("canvas"); cv.width = 270; cv.height = 480;
      const box = document.createElement("span"); box.className = "ex-img"; box.appendChild(cv);
      const nm = document.createElement("span"); nm.textContent = (s0.q || DHIKR[s0.d].q) ? "آية" : "ذكر وحديث";
      b.append(box, nm); b.setAttribute("aria-label", "حالة: " + nm.textContent);
      b.onclick = () => openStatus(st, nm.textContent);
      sr.appendChild(b);
      const big = document.createElement("canvas"); big.width = 1080; big.height = 1920;
      drawStatus(big, st).then(() => { const x = cv.getContext("2d"); x.drawImage(big, 0, 0, 270, 480); });
    });
  }

  function today() {
    const n = dayIndex();
    const ref = AYAT[n % AYAT.length]; const t = ayahText(ref);
    $("ex-ayah-t").textContent = "\uFD3F" + t + "\uFD3E"; $("ex-ayah-r").textContent = refLabel(ref);
    $("ex-ayah-tf").textContent = tafsirText(ref) || "";
    const s = ref.split(":")[0], a = ref.split(":")[1].split("-")[0];
    $("ex-ayah-read").href = "tafsir.html#s=" + s + "&a=" + a;
    $("ex-ayah-copy").onclick = () => copy("\uFD3F" + t + "\uFD3E\n" + refLabel(ref));
    $("ex-ayah-share").onclick = () => openStatus(resolve({ q: ref, pal: n }), "آية اليوم");
    const di = n % DHIKR.length, d = DHIKR[di]; const dt = d.q ? ayahText(d.q) : d.t;
    $("ex-dhikr-t").textContent = d.q ? "\uFD3F" + dt + "\uFD3E" : dt; $("ex-dhikr-r").textContent = d.s;
    $("ex-dhikr-copy").onclick = () => copy(dt + "\n" + d.s);
    $("ex-dhikr-share").onclick = () => openStatus(resolve({ d: di, pal: n + 2 }), "ذكر اليوم");
    if (typeof MF_NAMES !== "undefined") { const nm = MF_NAMES[n % MF_NAMES.length]; $("ex-nm-t").textContent = nm[0]; $("ex-nm-m").textContent = nm[1]; $("ex-nm-copy").onclick = () => copy(nm[0] + ": " + nm[1]); }
  }
  function prayers() {
    const NAMES = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
    let e = {}; try { e = (typeof loadLog === "function" ? loadLog() : {})[typeof todayKey === "function" ? todayKey() : ""] || {}; } catch (x) {}
    let n = 0; const box = $("ex-pr"); box.innerHTML = "";
    Object.keys(NAMES).forEach((k) => { const st = e[k]; if (st === "صليت" || st === "قضيت") n++; const d = document.createElement("div"); d.className = st === "صليت" ? "on" : st === "قضيت" ? "qa" : ""; d.innerHTML = "<b>✓</b>"; d.appendChild(document.createTextNode(NAMES[k])); box.appendChild(d); });
    $("ex-pr-sub").textContent = n ? "سجّلت " + ar(n) + " من ٥ صلوات اليوم." : "لم تسجّل صلوات اليوم بعد.";
    let k = {}; try { k = JSON.parse(localStorage.getItem("mirfaq.khatmah") || "{}"); } catch (x) {}
    const read = Math.max(0, Math.min(604, k.read || 0)), pct = Math.round(read / 604 * 100);
    $("ex-kh-s").textContent = read > 0 ? "قرأت " + ar(read) + " من ٦٠٤ صفحة (" + ar(pct) + "٪)." : "لم تبدأ ختمتك بعد.";
    $("ex-kh-b").style.width = pct + "%";
  }

  document.addEventListener("DOMContentLoaded", async () => {
    prayers(); tiles();
    $("ex-m-close").onclick = closeM; $("ex-modal").addEventListener("click", (e) => { if (e.target.id === "ex-modal") closeM(); });
    $("ex-m-share").onclick = async () => { if (!cur) return; const wp = cur.kind === "wp"; const b = await blobOf($("ex-cv"), wp ? "image/jpeg" : "image/png"); shareBlob(b, wp ? "mirfaq-" + cur.w.id + ".jpg" : "mirfaq-status.png"); };
    $("ex-m-save").onclick = async () => { if (!cur) return; const wp = cur.kind === "wp"; const b = await blobOf($("ex-cv"), wp ? "image/jpeg" : "image/png"); saveBlob(b, wp ? "mirfaq-" + cur.w.id + ".jpg" : "mirfaq-status-" + Date.now() + ".png"); };
    $("ex-m-set").onclick = () => { if (!cur || cur.kind !== "wp") return; try { const s = JSON.parse(localStorage.getItem("mirfaq.settings") || "{}"); s.wallpaper = cur.w.id; localStorage.setItem("mirfaq.settings", JSON.stringify(s)); } catch (e) {} if (typeof mfApplyWallpaper === "function") mfApplyWallpaper(); closeM(); toast("تم تعيين الخلفية"); };
    try {
      if (document.fonts) await Promise.all(["74px 'Amiri Quran'", "44px 'Amiri'"].map((f) => document.fonts.load(f, "ٱلْحَمْدُ")));
      const [q, t] = await Promise.all([get("data/quran-uthmani.txt"), get("data/tafsir-muyassar.txt")]);
      q.split("\n").forEach((l) => { const x = l.match(/^(\d+)\|(\d+)\|(.*)$/); if (x) Q[x[1] + ":" + x[2]] = x[3]; });
      t.split("\n").forEach((l) => { const x = l.match(/^(\d+)\|(\d+)\|(.*)$/); if (x) T[x[1] + ":" + x[2]] = x[3]; });
    } catch (e) {}
    today(); tiles();
  });
})();
