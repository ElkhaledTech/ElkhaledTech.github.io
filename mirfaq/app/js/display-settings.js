/* إعدادات العرض: تنسيق الوقت (12/24 ساعة)، شكل الأرقام (إنجليزية/عربية)، حجم الخط — تُحفظ فوراً وتعمل دون إنترنت */
document.addEventListener("DOMContentLoaded", () => {
  const anchor = document.getElementById("set-hijri") || document.getElementById("set-theme");
  if (!anchor || document.getElementById("set-time-format")) return;
  const card = anchor.closest(".card"); if (!card) return;
  const defs = [
    ["set-time-format", "تنسيق الوقت:", [["12", "12 ساعة (ص/م)"], ["24", "24 ساعة"]], "timeFormat", "12"],
    ["set-digits", "شكل الأرقام:", [["latin", "إنجليزية (123)"], ["arabic", "عربية (١٢٣)"]], "digits", "latin"],
    ["set-font-size", "حجم الخط:", [["small", "صغير"], ["medium", "متوسط"], ["large", "كبير"]], "fontSize", "medium"],
  ];
  const cur = loadSettings();
  defs.forEach(([id, label, opts, key, dflt]) => {
    const w = document.createElement("div"); w.className = "disp-set";
    const l = document.createElement("label"); l.setAttribute("for", id); l.textContent = label;
    const sel = document.createElement("select"); sel.id = id;
    opts.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); });
    sel.value = cur[key] || dflt;
    sel.addEventListener("change", () => {
      const st = loadSettings(); st[key] = sel.value; saveSettings(st);
      if (key === "fontSize" && window.mfApplyFontSize) window.mfApplyFontSize();
    });
    w.appendChild(l); w.appendChild(sel); card.appendChild(w);
  });
});
