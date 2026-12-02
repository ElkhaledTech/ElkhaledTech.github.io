/* الرئيسية 4.3: "اليوم في سطور" (تاريخ هجري، سلسلة الصلاة، الختمة، الصيام المستحب) + الجمعة */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  if (!$("hp-today")) return;
  const ar = (x) => (typeof arDigits === "function" ? arDigits(String(x)) : String(x));
  const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const set = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  const safe = (f) => { try { f(); } catch (e) { /* لا نكسر الصفحة */ } };


  if (typeof currentStreak !== "function") {
    window.dayKeyOffset = function (o) { const d = new Date(Date.now() + o * 86400000); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    window.statsFor = function (log, day) { const e = log[day] || {}; let prayed = 0, qada = 0; OBLIGATORY.forEach((k) => { if (e[k] === "صليت") prayed++; if (e[k] === "قضيت") qada++; }); return { prayed, qada }; };
    window.currentStreak = function (log) { let streak = 0; let ex = {}; try { ex = JSON.parse(localStorage.getItem("mirfaq.excused") || "{}"); } catch (e) {} for (let i = 0; i > -400; i--) { const s = statsFor(log, dayKeyOffset(i)); if (ex[dayKeyOffset(i)] && s.prayed < 5) continue; if (s.prayed === 5) streak++; else if (i < 0) break; else if (s.prayed + s.qada === 0 && i === 0) continue; else break; } return streak; };
  }
  safe(() => { const d = document.getElementById("hp-dua"); if (d && loadSettings().duaAfter === false) d.style.display = "none"; });
  safe(() => {
    set("hp-hijri-t", hijriDate());
    set("hp-hijri-s", DAYS[new Date().getDay()]);
  });

  safe(() => {
    const st = computeStats();
    set("hp-streak-t", st.streak > 0 ? "سلسلة " + ar(st.streak) + " يوم" : "ابدأ سلسلتك اليوم");
    set("hp-streak-s", st.prayed > 0 ? ar(st.total) + " نقطة · " + ar(st.prayed) + " صلاة مسجلة" : "سجّل صلواتك لتبدأ");
  });

  safe(() => {
    let k = {}; try { k = JSON.parse(localStorage.getItem("mirfaq.khatmah") || "{}"); } catch (e) {}
    const read = Math.max(0, Math.min(604, k.read || 0));
    const pct = Math.round(read / 604 * 100);
    set("hp-khatmah-t", read > 0 ? "الختمة " + ar(pct) + "٪" : "ابدأ ختمتك");
    set("hp-khatmah-s", ar(read) + " من ٦٠٤ صفحة");
    const bar = $("hp-khatmah-bar"); if (bar) bar.style.width = pct + "%";
  });

  // الصيام المستحب: الاثنين والخميس (رواه الترمذي)، الأيام البيض 13-14-15 (رواه النسائي)
  safe(() => {
    const info = (off) => {
      const d = new Date(Date.now() + off * 86400000), dow = d.getDay(), h = hijriParts(off);
      if (h.month === 9) return { t: "رمضان", why: "صيام الشهر فرض", no: false, ramadan: true };
      if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return { no: true, why: h.month === 10 ? "يوم عيد الفطر لا يُصام" : "أيام العيد والتشريق لا تُصام" };
      if (h.day >= 13 && h.day <= 15) return { ok: true, why: "من الأيام البيض (رواه النسائي)", dow };
      if (dow === 1 || dow === 4) return { ok: true, why: "يوم " + DAYS[dow] + " (رواه الترمذي)", dow };
      return { ok: false, dow };
    };
    const today = info(0);
    if (today.ramadan) { set("hp-fast-t", "شهر رمضان"); set("hp-fast-s", "صيام الشهر فرض، تقبّل الله منك"); return; }
    if (today.no) { set("hp-fast-t", "لا يُصام اليوم"); set("hp-fast-s", today.why); return; }
    if (today.ok) { set("hp-fast-t", "يُستحب الصيام اليوم"); set("hp-fast-s", today.why); return; }
    for (let i = 1; i <= 16; i++) {
      const n = info(i);
      if (n.ok) { set("hp-fast-t", "الصيام المستحب: " + (i === 1 ? "غداً" : DAYS[n.dow])); set("hp-fast-s", i === 1 ? n.why : "بعد " + ar(i) + " أيام · " + n.why); return; }
    }
    set("hp-fast-t", "الصيام المستحب"); set("hp-fast-s", "التقويم الهجري");
  });


  safe(() => {
    let d = { active: {}, done: [] }; try { d = Object.assign(d, JSON.parse(localStorage.getItem("mirfaq.plans") || "{}")); } catch (e) {}
    const n = Object.keys(d.active).length;
    set("hp-plans-t", n ? ar(n) + " خطة شغّالة" : "خططي");
    set("hp-plans-s", n ? "افتح لمتابعة اليوم" : "ابدأ خطة ختمة أو أذكار أو سنن");
  });
  safe(() => {
    const h0 = hijriParts(0);
    if (h0.month === 9) { set("hp-ram-t", "رمضان كريم"); set("hp-ram-s", "اليوم " + ar(h0.day) + " من الشهر"); return; }
    // بطاقة تذكير خطة قضاء الصيام (تظهر فقط بوجود خطة معتمدة)
    try {
      const pl = JSON.parse(localStorage.getItem("mirfaq.fastPlan") || "null");
      const fq = JSON.parse(localStorage.getItem("mirfaq.missedFasting") || "{}");
      const left = typeof fq.missed === "number" ? fq.missed : (pl && pl.days) || 0;
      const tile = document.getElementById("hp-fastplan");
      if (pl && pl.days > 0 && left > 0 && tile) {
        tile.style.display = "";
        const todayStr = new Date().toISOString().slice(0, 10);
        const isToday = window.mfFastCheer && mfFastCheer.isPlanDay(pl);
        const loggedToday = pl.lastDone === todayStr;
        set("hp-fastplan-t", "قضاء الصيام: باقي " + ar(left) + " يوم");
        set("hp-fastplan-s", isToday
          ? (loggedToday ? "سُجِّل صيام اليوم — تقبَّل الله منك" : "اليوم يوم قضاء في خطتك")
          : "وتيرتك " + ar(pl.pace) + " في الأسبوع — اضغط للمتابعة");
        // زر «قضيت» بلمسة واحدة يظهر في يوم القضاء قبل التسجيل
        let btn = tile.querySelector(".hp-fastplan-do");
        if (isToday && !loggedToday && !btn) {
          btn = document.createElement("button");
          btn.type = "button"; btn.className = "hp-fastplan-do"; btn.textContent = "قضيت";
          btn.addEventListener("click", (e) => {
            e.preventDefault(); e.stopPropagation();
            const f2 = JSON.parse(localStorage.getItem("mirfaq.missedFasting") || "{}");
            if (typeof f2.missed !== "number") f2.missed = pl.days;
            if (typeof f2.done !== "number") f2.done = 0;
            if (f2.missed <= 0) return;
            f2.missed--; f2.done++;
            localStorage.setItem("mirfaq.missedFasting", JSON.stringify(f2));
            pl.lastDone = todayStr;
            localStorage.setItem("mirfaq.fastPlan", JSON.stringify(pl));
            const tot = f2.missed + f2.done;
            if (window.mfFastCheer) mfFastCheer.show({ done: f2.done, left: f2.missed, pct: tot ? Math.round((f2.done / tot) * 100) : 0, completed: f2.missed === 0 });
            set("hp-fastplan-t", "قضاء الصيام: باقي " + ar(f2.missed) + " يوم");
            set("hp-fastplan-s", "سُجِّل صيام اليوم — تقبَّل الله منك");
            btn.remove();
          });
          tile.appendChild(btn);
        } else if (btn && (!isToday || loggedToday)) { btn.remove(); }
      }
    } catch (e) {}

    for (let i = 1; i <= 400; i++) { const h = hijriParts(i); if (h.month === 9 && h.day === 1) { { const t0 = new Date(); t0.setHours(0,0,0,0); const left = Math.floor((t0.getTime() + i * 86400000 - Date.now()) / 86400000); set("hp-ram-t", left > 0 ? "باقي " + ar(left) + " يوم على رمضان" : "رمضان غداً بإذن الله"); } set("hp-ram-s", "عدّاد رمضان " + ar(h.year)); return; } }
  });

  if (new Date().getDay() === 5) { const f = $("hp-friday"); if (f) f.style.display = ""; }
});
