/* ملفي: لوحة الإنجاز (إحصاءات، أهداف اليوم، الشارات، روابط سريعة). تُضاف فوق البطاقات الحالية بلا تكرار لها */
(function () {
  const $ = (i) => document.getElementById(i);
  const ar = (n) => (typeof arNum === "function" ? arNum(n) : String(n));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function goals() { try { return JSON.parse(localStorage.getItem("mirfaq.profile") || "{}") || {}; } catch (e) { return {}; } }
  function build() {
    const main = document.querySelector("main.page-main"), head = main && main.querySelector(".prof-card");
    if (!head || $("pp-wrap")) return;
    const s = computeStats(), r = rankFor(s.total), g = goals();
    const gp = g.goalPrayers || 5, gt = g.goalTasbih === undefined ? 100 : g.goalTasbih;
    const today = statsFor(s.log, todayKey());
    let ts = 0; try { const t = JSON.parse(localStorage.getItem("mirfaq.tasbih") || "{}"); ts = (t.byDay && t.byDay[todayKey()]) || 0; } catch (e) {}
    const days = Object.keys(s.log).filter((d) => statsFor(s.log, d).prayed > 0).sort();
    const since = days.length ? days[0] : "";
    let best = 0, run = 0, prev = null;
    days.filter((d) => statsFor(s.log, d).prayed === 5).forEach((d) => { const t = new Date(d + "T00:00:00").getTime(); run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1; prev = t; if (run > best) best = run; });
    const badges = badgeList(s), got = badges.filter((b) => b.ok);
    const pct = (a, b) => b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0;
    const tile = (ic, v, l) => '<div class="pp-t"><i data-icon="' + ic + '" data-icon-size="20"></i><b>' + v + "</b><small>" + l + "</small></div>";
    const w = document.createElement("div"); w.id = "pp-wrap";
    w.innerHTML =
      '<div class="pp-tiles">' + tile("flame", ar(s.streak), "سلسلتك الحالية") + tile("trophy", ar(best), "أطول سلسلة") + tile("star", ar(s.fullDays), "أيام كاملة") +
      tile("mosque", ar(s.prayed), "صلوات مسجلة") + tile("beads", ar(s.tasbihTotal), "تسبيحات") + tile("gem", ar(s.total), "نقطة") + "</div>" +
      '<div class="card pp-card"><h2><i data-icon="check"></i> أهداف اليوم</h2>' +
      '<div class="pp-g"><span>الصلوات</span><em>' + ar(today.prayed) + " / " + ar(gp) + '</em><div class="bar"><i style="width:' + pct(today.prayed, gp) + '%"></i></div></div>' +
      (gt > 0 ? '<div class="pp-g"><span>التسبيح</span><em>' + ar(ts) + " / " + ar(gt) + '</em><div class="bar"><i style="width:' + pct(ts, gt) + '%"></i></div></div>' : "") +
      '<small class="cal-note">غيّر أهدافك من بطاقة "أهدافي اليومية" بالأسفل.</small></div>' +
      '<div class="card pp-card"><h2><i data-icon="trophy"></i> شاراتي <small class="pp-cnt">' + ar(got.length) + " / " + ar(badges.length) + "</small></h2>" +
      '<div class="pp-badges">' + badges.map((b) => '<div class="pp-b' + (b.ok ? " on" : "") + '" title="' + esc(b.desc) + '"><i data-icon="' + esc(b.icon) + '" data-icon-size="22"></i><small>' + esc(b.title) + "</small></div>").join("") + "</div>" +
      '<a class="btn neutral pp-a" href="stats.html">كل الإنجازات والإحصائيات</a></div>' +
      '<div class="card pp-card"><h2><i data-icon="book"></i> اختصارات</h2><div class="pp-links"><a href="plans.html">خططي</a><a href="stats.html">الإحصائيات</a><a href="missed-prayers.html">الفوائت</a><a href="settings.html">الإعدادات</a></div>' +
      (since ? '<small class="cal-note">أول تسجيل لك: ' + esc(since) + "</small>" : "") + "</div>";
    head.insertAdjacentElement("afterend", w);
    w.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = mirfaqIcon(el.dataset.icon, el.dataset.iconSize ? Number(el.dataset.iconSize) : 20); });
  }
  if (document.readyState !== "loading") setTimeout(build, 0); else document.addEventListener("DOMContentLoaded", () => setTimeout(build, 0));
})();
