/* إحصائيات إضافية: آخر ٧ أيام، التزامك بكل صلاة (٣٠ يوماً)، أطول سلسلة */
document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main.page-main"); if (!main || !document.getElementById("rank-card")) return;
  const ar = (x) => (typeof arDigits === "function" ? arDigits(String(x)) : String(x));
  const log = loadLog();
  const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const DAYS = ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
  const NAMES = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
  const prayed = (k) => OBLIGATORY.filter((p) => ((log[k] || {})[p] === "صليت")).length;

  const week = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); week.push({ d, n: prayed(key(d)) }); }
  const wTotal = week.reduce((s, x) => s + x.n, 0);
  let c1 = document.createElement("div"); c1.className = "card";
  c1.innerHTML = "<h2><i data-icon='chart'></i> آخر ٧ أيام</h2><div class='sp-bars'>" + week.map((x) => "<div class='sp-col'><span class='sp-n'>" + ar(x.n) + "</span><div class='sp-bar'><i style='height:" + (x.n / 5 * 100) + "%'" + (x.n === 5 ? " class='full'" : "") + "></i></div><span class='sp-d'>" + DAYS[x.d.getDay()] + "</span></div>").join("") + "</div><p class='cal-note'>" + ar(wTotal) + " صلاة من ٣٥ هذا الأسبوع (" + ar(Math.round(wTotal / 35 * 100)) + "٪)</p>";

  const per = {}; OBLIGATORY.forEach((p) => per[p] = 0);
  for (let i = 0; i < 30; i++) { const d = new Date(); d.setDate(d.getDate() - i); const l = log[key(d)] || {}; OBLIGATORY.forEach((p) => { if (l[p] === "صليت") per[p]++; }); }
  let c2 = document.createElement("div"); c2.className = "card";
  c2.innerHTML = "<h2><i data-icon='mosque'></i> التزامك بكل صلاة (آخر ٣٠ يوماً)</h2>" + OBLIGATORY.map((p) => { const pc = Math.round(per[p] / 30 * 100); return "<div class='sp-row'><span>" + NAMES[p] + "</span><div class='sp-h'><i style='width:" + pc + "%'></i></div><b>" + ar(pc) + "٪</b></div>"; }).join("");

  // أطول سلسلة أيام كاملة
  const days = Object.keys(log).sort(); let best = 0, run = 0, prev = null;
  days.forEach((k) => { if (prayed(k) === 5) { const [y, m, d] = k.split("-").map(Number); const t = Date.UTC(y, m - 1, d); run = (prev !== null && t - prev === 86400000) ? run + 1 : 1; prev = t; best = Math.max(best, run); } else { run = 0; prev = null; } });
  let c3 = document.createElement("div"); c3.className = "card";
  c3.innerHTML = "<h2><i data-icon='trophy'></i> أرقامك القياسية</h2><div class='stats-grid'><div class='stat-box'><div class='num'>" + ar(best) + "</div><div class='name'>أطول سلسلة أيام كاملة</div></div><div class='stat-box'><div class='num'>" + ar(Math.max.apply(null, week.map((x) => x.n))) + "/٥</div><div class='name'>أفضل يوم هذا الأسبوع</div></div></div>";

  const anchor = document.getElementById("points-breakdown"); const ref = anchor ? anchor.closest(".card") : null;
  [c1, c2, c3].forEach((c) => main.insertBefore(c, ref || null));
  if (window.mfApply) mfApply(main);
  try { document.querySelectorAll("[data-icon]").forEach((e) => { if (!e.firstChild && window.mirfaqIcon) e.innerHTML = mirfaqIcon(e.dataset.icon, +e.dataset.iconSize || 20); }); } catch (e) {}
});
