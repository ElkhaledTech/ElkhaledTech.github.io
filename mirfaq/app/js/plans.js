/* مِرفاق: الخطط. خطط عبادة بسيطة بمتابعة يومية، تتصل بسجل الصلوات والختمة، وتغذّي الشارات والإحصائيات. */
const MF_PLANS = [
  { id: "prayers", icon: "mosque", title: "المحافظة على الصلوات الخمس", desc: "صلّ الصلوات الخمس في كل يوم وسجّلها. تُحسب تلقائياً من سجل صلواتك.", days: [7, 21, 40], auto: "prayers", tasks: [] },
  { id: "khatmah", icon: "quran", title: "ختمة القرآن", desc: "اقرأ وردك اليومي من المصحف. يُحسب تلقائياً من متابعة الختمة (٦٠٤ صفحة).", days: [30, 60, 90], auto: "khatmah", tasks: [] },
  { id: "azkar", icon: "book", title: "أذكار اليوم والليلة", desc: "حافظ على أذكار الصباح والمساء والنوم.", days: [7, 21, 40], tasks: [["m", "أذكار الصباح"], ["e", "أذكار المساء"], ["s", "أذكار النوم"]] },
  { id: "rawatib", icon: "moon", title: "السنن الرواتب", desc: "اثنتا عشرة ركعة في اليوم والليلة. قال النبي ﷺ: «ما من عبد مسلم يصلي لله كل يوم ثنتي عشرة ركعة تطوعاً غير فريضة إلا بنى الله له بيتاً في الجنة» (رواه مسلم).", days: [7, 21, 40], tasks: [["r", "السنن الرواتب اليوم"]] },
];
(function () {
  const K = "mirfaq.plans";
  const $ = (id) => document.getElementById(id);
  const ar = (x) => (typeof arDigits === "function" ? arDigits(String(x)) : String(x));
  const load = () => { try { return Object.assign({ active: {}, done: [] }, JSON.parse(localStorage.getItem(K) || "{}")); } catch (e) { return { active: {}, done: [] }; } };
  const save = (d) => localStorage.setItem(K, JSON.stringify(d));
  const dayKey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); };
  const diff = (a, b) => { const p = (k) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 86400000); };

  /* هل أُنجز يوم معيّن من الخطة؟ */
  function dayDone(plan, st, key) {
    if (plan.auto === "prayers") { const l = (typeof loadLog === "function" ? loadLog() : {})[key] || {}; return OBLIGATORY.every((p) => l[p] === "صليت"); }
    if (plan.auto === "khatmah") { let k = {}; try { k = JSON.parse(localStorage.getItem("mirfaq.khatmah") || "{}"); } catch (e) {} const per = Math.ceil(604 / (st.days || 30)); return ((k.byDay || {})[key] || 0) >= per; }
    const got = (st.done[key] || []); return plan.tasks.every((t) => got.includes(t[0]));
  }
  function progress(plan, st) {
    const today = dayKey(new Date()); const span = Math.min(st.days, diff(st.start, today) + 1);
    let n = 0, streak = 0, run = 0;
    for (let i = 0; i < span; i++) { if (dayDone(plan, st, addDays(st.start, i))) { n++; run++; } else if (addDays(st.start, i) !== today) run = 0; }
    streak = run;
    return { n, span, streak, pct: Math.round(n / st.days * 100), finished: n >= st.days, expired: diff(st.start, today) >= st.days };
  }
  /* للشارات والإحصائيات: يُستدعى من points.js */
  window.mfPlansSummary = function () {
    const d = load(); let started = 0, best = 0; Object.keys(d.active).forEach((id) => { started++; });
    return { started: started + d.done.length, completed: d.done.length };
  };

  function render() {
    const d = load(), today = dayKey(new Date());
    // أنهِ الخطط التي اكتملت
    MF_PLANS.forEach((pl) => { const st = d.active[pl.id]; if (!st) return; const p = progress(pl, st); if (p.finished) { d.done.push({ id: pl.id, days: st.days, at: today }); delete d.active[pl.id]; } });
    save(d);
    const act = $("pl-active"); act.innerHTML = "";
    const ids = Object.keys(d.active);
    $("pl-sum").textContent = ids.length ? "لديك " + ar(ids.length) + " خطة نشطة" + (d.done.length ? " · أكملت " + ar(d.done.length) : "") : (d.done.length ? "أكملت " + ar(d.done.length) + " خطة. ابدأ خطة جديدة." : "اختر خطة وابدأ؛ كل خطة تتابع تقدمك يومياً وتفتح لك شارات.");
    ids.forEach((id) => {
      const pl = MF_PLANS.find((x) => x.id === id), st = d.active[id], p = progress(pl, st);
      const c = document.createElement("div"); c.className = "card pl-card";
      let h = "<h2>" + mirfaqIcon(pl.icon, 22) + " " + pl.title + "</h2>";
      h += "<div class='pl-prog'><div class='pl-bar'><i style='width:" + p.pct + "%'></i></div><span>" + ar(p.n) + " / " + ar(st.days) + " يوم</span></div>";
      h += "<p class='cal-note'>اليوم " + ar(Math.min(st.days, diff(st.start, today) + 1)) + " من " + ar(st.days) + (p.streak > 1 ? " · التزام متواصل " + ar(p.streak) + " أيام" : "") + "</p>";
      if (pl.auto) {
        const ok = dayDone(pl, st, today);
        h += "<p class='pl-today " + (ok ? "ok" : "") + "'>" + (ok ? "أنجزت يوم اليوم ✓" : (pl.auto === "prayers" ? "سجّل صلواتك الخمس اليوم لتُحسب" : "اقرأ وردك اليوم: " + ar(Math.ceil(604 / st.days)) + " صفحة")) + "</p>";
        h += "<a class='btn small' href='" + (pl.auto === "prayers" ? "index.html" : "khatmah.html") + "'>" + (pl.auto === "prayers" ? "سجّل الصلوات" : "افتح الختمة") + "</a> ";
      } else {
        h += "<div class='pl-tasks'>" + pl.tasks.map((t) => { const on = (st.done[today] || []).includes(t[0]); return "<label class='pl-task'><input type='checkbox' data-p='" + id + "' data-t='" + t[0] + "'" + (on ? " checked" : "") + "> " + t[1] + "</label>"; }).join("") + "</div>";
      }
      h += "<button class='btn small neutral' data-stop='" + id + "' type='button'>إيقاف الخطة</button>";
      c.innerHTML = h; act.appendChild(c);
    });
    const cat = $("pl-catalog"); cat.innerHTML = "";
    MF_PLANS.filter((pl) => !d.active[pl.id]).forEach((pl) => {
      const c = document.createElement("div"); c.className = "card pl-card";
      c.innerHTML = "<h2>" + mirfaqIcon(pl.icon, 22) + " " + pl.title + "</h2><p>" + pl.desc + "</p><div class='pl-start'>" + pl.days.map((n) => "<button class='btn small' data-start='" + pl.id + "' data-days='" + n + "' type='button'>" + ar(n) + " يوم</button>").join("") + "</div>";
      cat.appendChild(c);
    });
    if (window.mfApply) mfApply(document.body);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-start],[data-stop]"); if (!t) return;
    const d = load();
    if (t.dataset.start) { const pl = MF_PLANS.find((x) => x.id === t.dataset.start); const n = +t.dataset.days; let st = { start: dayKey(new Date()), days: n, done: {} }; if (pl.auto === "khatmah") { try { const k = JSON.parse(localStorage.getItem("mirfaq.khatmah") || "{}"); k.days = n; k.start = st.start; k.byDay = k.byDay || {}; localStorage.setItem("mirfaq.khatmah", JSON.stringify(k)); } catch (er) {} } d.active[pl.id] = st; }
    else if (t.dataset.stop) { if (!confirm("إيقاف الخطة؟ ستفقد تقدمها الحالي.")) return; delete d.active[t.dataset.stop]; }
    save(d); render();
  });
  document.addEventListener("change", (e) => {
    const t = e.target.closest("input[data-p]"); if (!t) return;
    const d = load(), st = d.active[t.dataset.p]; if (!st) return; const k = dayKey(new Date());
    const cur = new Set(st.done[k] || []); if (t.checked) cur.add(t.dataset.t); else cur.delete(t.dataset.t); st.done[k] = Array.from(cur); save(d); render();
  });
  document.addEventListener("DOMContentLoaded", () => { if ($("pl-active")) render(); });
})();
