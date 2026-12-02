/* مِرفاق — المصحف بالتفسير: نص الآيات مع التفسير الميسَّر، يعمل دون اتصال */
(function () {
  const $ = (i) => document.getElementById(i);
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const get = (u) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("GET", u); x.onload = () => ((x.status === 200 || x.status === 0) && x.responseText ? res(x.responseText) : rej(new Error("load " + u))); x.onerror = rej; x.send(); });
  const FK = "mirfaq.tafsirFs", LAST = "mirfaq.tafsirLast", CH = 12;
  let AY = null, TF = null, BAS = "", cur = 1, shown = 0, fs = +(localStorage.getItem(FK) || 0) || 16;
  function parse(t, out) { t.split("\n").forEach((l) => { const m = l.match(/^(\d+)\|(\d+)\|(.*)$/); if (m) (out[+m[1]] = out[+m[1]] || [])[+m[2]] = m[3]; }); }
  function load() {
    return Promise.all([get("data/quran-uthmani.txt"), get("data/tafsir-muyassar.txt")]).then(([q, t]) => {
      AY = []; TF = []; parse(q, AY); parse(t, TF); BAS = AY[1][1];
    });
  }
  const ayahText = (s, a) => { let t = AY[s][a]; if (a === 1 && s !== 1 && s !== 9 && t.startsWith(BAS)) t = t.slice(BAS.length).trim(); return t; };
  function applyFs() { const r = document.documentElement.style; r.setProperty("--tf-t", fs + "px"); r.setProperty("--tf-q", Math.round(fs * 1.65) + "px"); }
  function more() {
    const list = $("tf-list"), n = AY[cur].length - 1, frag = document.createDocumentFragment();
    const end = Math.min(n, shown + CH);
    for (let a = shown + 1; a <= end; a++) {
      const d = document.createElement("section"); d.className = "tf-ay"; d.id = "t" + a;
      const q = document.createElement("div"); q.className = "tf-q";
      q.appendChild(document.createTextNode(ayahText(cur, a) + " "));
      const e = document.createElement("span"); e.className = "q-end"; e.textContent = ar(a); q.appendChild(e);
      const t = document.createElement("div"); t.className = "tf-t";
      const h = document.createElement("span"); h.className = "tf-t-h"; h.textContent = "التفسير الميسَّر";
      const p = document.createElement("p"); p.textContent = (TF[cur] && TF[cur][a]) || "";
      t.appendChild(h); t.appendChild(p); d.appendChild(q); d.appendChild(t); frag.appendChild(d);
    }
    list.appendChild(frag); shown = end;
    $("tf-more").style.display = shown < n ? "" : "none";
    if (shown < n) $("tf-more").textContent = "عرض المزيد من الآيات (" + ar(n - shown) + " متبقية)";
  }
  function open(s, a) {
    cur = s; shown = 0; $("tf-list").innerHTML = "";
    $("tf-surah").value = s;
    const n = AY[s].length - 1;
    $("tf-head").innerHTML = "<div class='mu-surah-h'><div class='mu-sh'><span class='mu-sh-l'></span><div class='mu-sh-c'><b>سورة " + MF_SURAHS[s - 1] + "</b><small>" + mfSurahType(s) + " · عدد آياتها " + ar(n) + "</small></div><span class='mu-sh-l'></span></div></div>" + (s !== 1 && s !== 9 ? "<div class='tf-basm'>" + BAS + "</div>" : "");
    $("tf-ayah").max = n;
    $("tf-prev").style.display = s > 1 ? "" : "none"; $("tf-next").style.display = s < 114 ? "" : "none";
    if (a > 1) { while (shown < a && shown < n) more(); }
    else more();
    try { localStorage.setItem(LAST, JSON.stringify({ s: s, a: a || 1 })); history.replaceState("", "", "#s=" + s + (a > 1 ? "&a=" + a : "")); } catch (e) {}
    if (a > 1) { const el = $("t" + a); if (el) { el.classList.add("hl"); setTimeout(() => el.scrollIntoView({ block: "start" }), 30); } }
    else window.scrollTo(0, 0);
  }
  document.addEventListener("DOMContentLoaded", () => {
    applyFs();
    load().then(() => {
      const sel = $("tf-surah");
      MF_SURAHS.forEach((n, i) => { const o = document.createElement("option"); o.value = i + 1; o.textContent = (i + 1) + ". " + n + " (" + mfSurahType(i + 1) + ")"; sel.appendChild(o); });
      sel.onchange = () => open(+sel.value, 1);
      $("tf-more").onclick = more;
      $("tf-prev").onclick = () => open(Math.max(1, cur - 1), 1);
      $("tf-next").onclick = () => open(Math.min(114, cur + 1), 1);
      $("tf-go").onclick = () => { const a = +$("tf-ayah").value, n = AY[cur].length - 1; if (a >= 1 && a <= n) open(cur, a); else if (mfUI.toast) mfUI.toast("رقم الآية خارج النطاق (١–" + ar(n) + ")."); };
      $("tf-fs-m").onclick = () => { fs = Math.max(13, fs - 1); localStorage.setItem(FK, fs); applyFs(); };
      $("tf-fs-p").onclick = () => { fs = Math.min(26, fs + 1); localStorage.setItem(FK, fs); applyFs(); };
      const m = location.hash.match(/s=(\d+)(?:&a=(\d+))?/);
      let s = 1, a = 1;
      if (m && AY[+m[1]]) { s = +m[1]; a = +(m[2] || 1); if (!AY[s][a]) a = 1; }
      else { try { const l = JSON.parse(localStorage.getItem(LAST) || "null"); if (l && AY[l.s]) { s = l.s; a = 1; } } catch (e) {} }
      open(s, a);
    }).catch(() => { $("tf-list").innerHTML = "<p class='tf-note'>تعذّر تحميل بيانات التفسير. أعد المحاولة.</p>"; });
  });
})();
