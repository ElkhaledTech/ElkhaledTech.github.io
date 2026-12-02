/* تشجيع قضاء الصيام: نافذة إنجاز مشتركة بين صفحة القضاء والرئيسية.
   window.mfFastCheer.show({done, left, pct, completed, planLink})
   window.mfFastCheer.isPlanDay(plan, date) */
(function () {
  if (window.mfFastCheer) return;
  const css = `
.fqc-back{position:fixed;inset:0;background:rgba(3,20,16,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:22px;opacity:0;transition:opacity .18s}
.fqc-back.open{opacity:1}
.fqc-card{width:100%;max-width:360px;background:var(--card-solid,#fffdf8);color:var(--text,#12332b);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:22px 18px 16px;text-align:center;transform:scale(.94);transition:transform .2s}
.fqc-back.open .fqc-card{transform:none}
body.dark .fqc-card{background:#0c2a25;color:#f3ecd8}
.fqc-title{font-weight:800;font-size:1.15rem;color:#0b6b4f;margin-bottom:12px}
body.dark .fqc-title{color:#e6c878}
.fqc-stats{display:flex;gap:8px;justify-content:center;margin-bottom:12px}
.fqc-stat{flex:1;background:rgba(11,107,79,.07);border-radius:14px;padding:10px 4px}
body.dark .fqc-stat{background:rgba(255,255,255,.06)}
.fqc-stat b{display:block;font-size:1.25rem;color:#0b6b4f}
body.dark .fqc-stat b{color:#e6c878}
.fqc-stat small{opacity:.75;font-size:.72rem}
.fqc-bar{height:8px;border-radius:6px;background:rgba(128,128,128,.18);overflow:hidden;margin:0 6px 14px}
.fqc-bar i{display:block;height:100%;background:linear-gradient(90deg,#0b6b4f,#c9a24a);border-radius:6px}
.fqc-line{line-height:2;font-size:.95rem;margin:0 4px 16px}
.fqc-line .fqc-ref{display:block;font-size:.75rem;opacity:.65;margin-top:2px}
.fqc-acts{display:flex;gap:10px}
.fqc-acts button{flex:1;padding:12px;border-radius:12px;border:0;font:inherit;font-weight:800;cursor:pointer}
.fqc-ok{background:#0b6b4f;color:#fff}
.fqc-plan{background:rgba(201,162,74,.18);color:inherit;border:1.5px solid rgba(201,162,74,.55)!important}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const ar = (n) => Number(n).toLocaleString("ar-EG");

  // عبارات تشجيعية بالفصحى، بعضها بنص موثوق قصير
  const LINES = [
    { t: "تقبَّل الله منك؛ كل يوم تقضيه يُنقص ما في ذمَّتك ويقرِّبك من الختام." },
    { t: "«الصِّيَامُ جُنَّةٌ»", r: "متفق عليه" },
    { t: "«أَحَبُّ الأعمالِ إلى اللهِ أدومُها وإن قلَّ»", r: "متفق عليه" },
    { t: "﴿فَعِدَّةٌ مِنْ أَيَّامٍ أُخَرَ﴾", r: "سورة البقرة ١٨٤" },
    { t: "«ما من عبدٍ يصومُ يومًا في سبيلِ اللهِ إلا باعدَ اللهُ بذلك اليومِ وجهَه عن النارِ سبعين خريفًا»", r: "متفق عليه" },
    { t: "القليل الدائم يبلغ الغاية؛ ثابر على وتيرتك." }
  ];
  function line() {
    let i = 0;
    try { i = (+localStorage.getItem("mirfaq.fastCheer.i") || 0); } catch (e) {}
    const l = LINES[i % LINES.length];
    try { localStorage.setItem("mirfaq.fastCheer.i", String(i + 1)); } catch (e) {}
    return l;
  }

  function show(o) {
    o = o || {};
    const done = o.done || 0, left = o.left || 0, pct = o.pct || 0, completed = !!o.completed;
    const back = document.createElement("div"); back.className = "fqc-back";
    const card = document.createElement("div"); card.className = "fqc-card"; card.setAttribute("role", "dialog");
    const l = completed
      ? { t: "«الصيامُ جُنَّةٌ» — ونسأل الله أن يتقبل منك ويغفر لك.", r: "متفق عليه" }
      : line();
    card.innerHTML =
      '<div class="fqc-title">' + (completed ? "تمَّ القضاء بحمد الله" : "تقبَّل الله منك") + "</div>" +
      '<div class="fqc-stats">' +
        '<div class="fqc-stat"><b>' + ar(done) + "</b><small>يوم قضيته</small></div>" +
        '<div class="fqc-stat"><b>' + ar(left) + "</b><small>يوم متبقٍّ</small></div>" +
        '<div class="fqc-stat"><b>' + ar(pct) + "%</b><small>من الخطة</small></div>" +
      "</div>" +
      '<div class="fqc-bar"><i style="width:' + Math.min(100, Math.max(0, pct)) + '%"></i></div>' +
      '<div class="fqc-line">' + (completed ? "الحمد لله الذي أعانك حتى أتممت ما عليك من القضاء؛ برئت ذمَّتك بإذن الله. " : "") + l.t + (l.r ? '<span class="fqc-ref">' + l.r + "</span>" : "") + "</div>" +
      '<div class="fqc-acts"><button type="button" class="fqc-plan">' + (completed ? "افتح الصفحة" : "افتح الخطة") + '</button><button type="button" class="fqc-ok">تمام</button></div>';
    back.appendChild(card); document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add("open"));
    const close = () => { back.classList.remove("open"); setTimeout(() => back.remove(), 190); };
    card.querySelector(".fqc-ok").addEventListener("click", close);
    card.querySelector(".fqc-plan").addEventListener("click", () => {
      close();
      if (o.planLink) {
        const el = document.querySelector(o.planLink);
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        location.href = "missed-fasting.html";
      } else {
        location.href = "missed-fasting.html";
      }
    });
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
  }

  // هل هذا اليوم يوم قضاء في الخطة؟ توزيع أيام الوتيرة على الأسبوع بدءًا من يوم اعتماد الخطة
  function planDows(pl) {
    if (!pl || !pl.days || !pl.pace) return [];
    const pace = Math.min(7, Math.max(1, +pl.pace));
    const anchor = pl.savedAt ? new Date(pl.savedAt + "T00:00:00").getDay() : new Date().getDay();
    const set = [];
    for (let i = 0; i < pace; i++) set.push((anchor + Math.round((i * 7) / pace)) % 7);
    return set;
  }
  function isPlanDay(pl, d) {
    return planDows(pl).indexOf((d || new Date()).getDay()) !== -1;
  }

  window.mfFastCheer = { show, planDows, isPlanDay };
})();
