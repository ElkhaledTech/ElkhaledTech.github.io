/* الصيام الفائت: عدّاد الأيام + حاسبة قضاء + خطة تذكير على الرئيسية.
   البيانات: mirfaq.missedFasting {missed, done} (نفس مفاتيح الصفحة القديمة)
   الخطة: mirfaq.fastPlan {days, pace, savedAt} */
(function () {
  const $ = (id) => document.getElementById(id);
  const K = "mirfaq.missedFasting", PK = "mirfaq.fastPlan";
  const ar = (n) => Number(n).toLocaleString("ar-EG");
  const arDate = (d) => d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function load() {
    let f = {};
    try { f = JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) {}
    if (typeof f.missed !== "number" || f.missed < 0) f.missed = 0;
    if (typeof f.done !== "number" || f.done < 0) f.done = 0;
    return f;
  }
  function saveF(f) { localStorage.setItem(K, JSON.stringify(f)); }

  function nextRamadan() {
    // نفس منهج الرئيسية: أول يوم يكون فيه التاريخ الهجري 1 رمضان
    if (typeof hijriParts !== "function") return null;
    for (let i = 1; i <= 400; i++) {
      const h = hijriParts(i);
      if (h.month === 9 && h.day === 1) {
        const t = new Date(); t.setHours(0, 0, 0, 0);
        return new Date(t.getTime() + i * 86400000);
      }
    }
    return null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    let f = load();

    function render() {
      $("fq-missed").textContent = ar(f.missed);
      $("fq-done").textContent = ar(f.done);
      $("fq-left").textContent = ar(f.missed);
      const tot = f.missed + f.done;
      const pct = tot ? Math.round((f.done / tot) * 100) : 0;
      $("fq-pct").textContent = ar(pct) + "%";
      $("fq-ring").style.setProperty("--p", pct);
      const inp = $("fq-in-days");
      if (document.activeElement !== inp) inp.value = f.missed;
      saveF(f);
      calc();
    }

    $("fq-add").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-n]");
      if (!b) return;
      f.missed += +b.dataset.n;
      render();
    });
    $("fq-qada").addEventListener("click", () => {
      if (f.missed > 0) {
        f.missed--; f.done++; render();
        // سجّل إنجاز اليوم في الخطة حتى لا تتكرر بطاقة التذكير
        try {
          const pl = JSON.parse(localStorage.getItem(PK) || "null");
          if (pl) { pl.lastDone = new Date().toISOString().slice(0, 10); localStorage.setItem(PK, JSON.stringify(pl)); }
        } catch (e) {}
        // نافذة تشجيع: عادية أثناء التقدم، وأقوى عند إتمام القضاء
        if (window.mfFastCheer) {
          const tot = f.missed + f.done;
          mfFastCheer.show({ done: f.done, left: f.missed, pct: tot ? Math.round((f.done / tot) * 100) : 0, completed: f.missed === 0, planLink: "#fq-calc-card" });
        }
      }
    });
    $("fq-undo-add").addEventListener("click", () => { if (f.missed > 0) { f.missed--; render(); } });
    $("fq-undo-qada").addEventListener("click", () => { if (f.done > 0) { f.done--; f.missed++; render(); } });

    function calc() {
      const days = Math.max(0, parseInt($("fq-in-days").value || "0", 10) || 0);
      const pace = +$("fq-in-pace").value;
      const box = $("fq-result");
      if (!days) {
        box.innerHTML = "<p class='fq-ok'>لا شيء عليك — تقبّل الله طاعتك.</p>";
        return;
      }
      const weeks = Math.ceil(days / pace);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const finish = new Date(today.getTime() + weeks * 7 * 86400000);
      const ram = nextRamadan();
      let html = "<div class='fq-line'><span>تبدأ من:</span><b>" + arDate(today) + "</b></div>" +
        "<div class='fq-line'><span>تنتهي تقريباً:</span><b>" + arDate(finish) + "</b></div>";
      if (ram) {
        const left = Math.round((ram - today) / 86400000);
        if (finish <= ram) {
          html += "<div class='fq-line fq-ok'><span>قبل رمضان بـ" + ar(Math.round((ram - finish) / 86400000)) + " يوماً بإذن الله</span></div>";
        } else {
          // أقل وتيرة تكفي للانتهاء قبل رمضان
          let need = 7;
          for (let pd = 1; pd <= 7; pd++) { if (Math.ceil(days / pd) * 7 <= left) { need = pd; break; } }
          html += "<div class='fq-line fq-warn'><span>بهذه الوتيرة يدخل عليك رمضان قبل الانتهاء. لتنتهي قبله (" + ar(left) + " يوماً متبقية) تحتاج " + ar(need) + (need === 1 ? " يوم" : " أيام") + " في الأسبوع على الأقل.</span></div>";
        }
      }
      box.innerHTML = html;
    }
    $("fq-in-days").addEventListener("input", calc);
    $("fq-in-pace").addEventListener("change", calc);

    // اعتماد الخطة: تذكير دائم على الرئيسية
    const stEl = $("fq-plan-state");
    function planState() {
      let pl = null;
      try { pl = JSON.parse(localStorage.getItem(PK) || "null"); } catch (e) {}
      if (pl && pl.days > 0) {
        stEl.style.display = "";
        stEl.textContent = "خطتك الحالية: " + ar(pl.days) + " يوماً بوتيرة " + ar(pl.pace) + " في الأسبوع — تظهر لك بطاقة تذكير على الرئيسية حتى تنتهي.";
      } else {
        stEl.style.display = "none";
      }
    }
    $("fq-plan-save").addEventListener("click", () => {
      const days = Math.max(0, parseInt($("fq-in-days").value || "0", 10) || 0);
      const pace = +$("fq-in-pace").value;
      if (!days) return;
      localStorage.setItem(PK, JSON.stringify({ days, pace, savedAt: new Date().toISOString().slice(0, 10) }));
      planState();
      if (window.mfUI && mfUI.toast) mfUI.toast("اعتُمدت الخطة — ستجدها على الرئيسية");
    });

    render();
    planState();
  });
})();
