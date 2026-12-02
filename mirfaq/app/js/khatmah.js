(function () {
  const K = "mirfaq.khatmah", PAGES = 604, $ = (i) => document.getElementById(i);
  const day = () => todayKey();
  const load = () => { try { return Object.assign({ start: day(), days: 30, read: 0, byDay: {}, finished: 0 }, JSON.parse(localStorage.getItem(K) || "{}")); } catch (e) { return { start: day(), days: 30, read: 0, byDay: {}, finished: 0 }; } };
  const save = (s) => localStorage.setItem(K, JSON.stringify(s));
  function draw() {
    const s = load(); const pct = Math.min(100, Math.round(s.read / PAGES * 100));
    $("k-pct").textContent = pct + "%";
    $("k-line").textContent = s.read + " / " + PAGES + " صفحة";
    const ring = $("k-ring"); if (ring) { const C = 2 * Math.PI * 52; ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C * (1 - pct / 100); }
    const fin = $("k-fin"); if (fin) fin.textContent = s.finished || 0;
    const tn = $("k-today-n"); if (tn) tn.textContent = s.byDay[day()] || 0;
    $("k-days").value = s.days;
    const per = Math.ceil(PAGES / s.days);
    const elapsed = Math.max(0, Math.round((new Date(day()) - new Date(s.start)) / 86400000));
    const should = Math.min(PAGES, per * (elapsed + 1));
    $("k-target").textContent = "وردك اليومي: " + per + " صفحة تقريباً" + (s.read >= should ? " (أنت في الموعد)" : " (متأخر " + (should - s.read) + " صفحة عن الخطة)");
  }
  function add(n) {
    const s = load(); const add = Math.min(n, PAGES - s.read); if (add <= 0) return;
    s.read += add; s.byDay[day()] = (s.byDay[day()] || 0) + add; s.last = add;
    if (s.read >= PAGES) { s.finished++; s.read = 0; s.start = day(); s.byDay = {}; }
    save(s); draw();
  }
  document.addEventListener("DOMContentLoaded", () => {
    let n = 1;
    const stepBtns = Array.from(document.querySelectorAll(".kh-step button"));
    const lbl = () => { $("k-add").textContent = "سجّلت ورد اليوم (+" + arDigits(n) + (n === 1 ? " صفحة" : " صفحات") + ")"; };
    stepBtns.forEach((b) => b.onclick = async () => {
      let v = +b.dataset.n;
      if (v === 0) {
        const t = await mfUI.prompt("كم صفحة قرأت؟ (مثال: 12)", "");
        v = Math.max(1, Math.min(604, Math.round(+t || 0)));
        if (!t || !v) return;
      }
      n = v; stepBtns.forEach((x) => x.classList.toggle("on", x === b)); lbl();
    });
    lbl();
    $("k-add").onclick = () => add(n);
    $("k-p20").onclick = () => add(20);
    $("k-undo").onclick = () => { const s = load(); const n = Math.min(s.last || 0, s.read, s.byDay[day()] || 0); if (!n) return; s.read -= n; s.byDay[day()] -= n; s.last = 0; save(s); draw(); };
    $("k-days").addEventListener("change", () => { const s = load(); s.days = Math.max(1, Math.min(365, +$("k-days").value || 30)); save(s); draw(); });
    $("k-new").onclick = async () => { if (await mfUI.confirm("بدء ختمة جديدة يمسح تقدم الختمة الحالية. متابعة؟", { danger: true })) { const s = load(); s.read = 0; s.start = day(); s.byDay = {}; save(s); draw(); } };
    draw();
  });
})();

/* الختمة الجماعية */
(function () {
  const GK = "mirfaq.khatmah.group", $ = (i) => document.getElementById(i);
  const load = () => { try { return Object.assign({ people: [], parts: {}, sel: null }, JSON.parse(localStorage.getItem(GK) || "{}")); } catch (e) { return { people: [], parts: {}, sel: null }; } };
  const save = (s) => localStorage.setItem(GK, JSON.stringify(s));
  const JUZ_NAMES = (n) => "الجزء " + n;
  function stateOf(s, j) { const p = s.parts[j]; return p ? (p.done ? "done" : "held") : "free"; }
  function drawG() {
    const s = load();
    const pp = $("kg-people"); pp.innerHTML = "";
    s.people.forEach((name) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "kh-person" + (s.sel === name ? " on" : ""); b.textContent = name;
      b.onclick = () => { s.sel = s.sel === name ? null : name; save(s); drawG(); };
      pp.appendChild(b);
    });
    const g = $("kg-grid"); g.innerHTML = "";
    for (let j = 1; j <= 30; j++) {
      const st = stateOf(s, j), p = s.parts[j];
      const c = document.createElement("button"); c.type = "button";
      c.className = "kh-juz " + st;
      c.innerHTML = "<b>" + j + "</b>" + (p ? "<small>" + p.by + "</small>" : "<small>متاح</small>");
      c.setAttribute("aria-label", JUZ_NAMES(j) + (p ? " — " + p.by + (p.done ? " (مكتمل)" : " (محجوز)") : " — متاح"));
      c.onclick = () => {
        const cur = s.parts[j];
        if (!cur) {
          if (!s.sel) { if (window.mfUI && mfUI.toast) mfUI.toast("اختر اسم المشارك أولاً"); return; }
          s.parts[j] = { by: s.sel, done: false };
        } else if (!cur.done) cur.done = true;
        else delete s.parts[j];
        save(s); drawG();
      };
      g.appendChild(c);
    }
    const done = Object.keys(s.parts).filter((j) => s.parts[j].done).length;
    const held = Object.keys(s.parts).filter((j) => !s.parts[j].done).length;
    $("kg-line").textContent = s.people.length || held || done
      ? "مكتمل " + done + " من 30 جزءاً" + (held ? " · محجوز " + held : "") + (done === 30 ? " — تمّت الختمة، تقبّل الله" : "")
      : "لم تُوزَّع أجزاء بعد.";
  }
  function summary() {
    const s = load();
    const rows = Object.keys(s.parts).sort((a, b) => a - b).map((j) => "الجزء " + j + ": " + s.parts[j].by + (s.parts[j].done ? " ✓" : ""));
    const done = Object.keys(s.parts).filter((j) => s.parts[j].done).length;
    return "ختمتنا الجماعية (مِرفاق)\n" + (rows.length ? rows.join("\n") + "\n" : "") + "مكتمل " + done + " من 30 جزءاً";
  }
  document.addEventListener("DOMContentLoaded", () => {
    if (!$("kg-grid")) return;
    $("kg-add").onclick = () => {
      const v = $("kg-name").value.trim(); if (!v) return;
      const s = load(); if (!s.people.includes(v)) s.people.push(v); s.sel = v; save(s);
      $("kg-name").value = ""; drawG();
    };
    $("kg-share").onclick = () => { const t = summary(); if (navigator.share) navigator.share({ text: t }).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(t); if (window.mfUI && mfUI.toast) mfUI.toast("نُسخ الملخص"); } };
    $("kg-copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(summary()); if (window.mfUI && mfUI.toast) mfUI.toast("نُسخ الملخص"); };
    drawG();
  });
})();
