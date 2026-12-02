/* يجمع إعدادات كل صلاة في بطاقتها: تشغيل/إيقاف، الصوت، مستوى الصوت (نقل العناصر الموجودة، بلا تكرار) */
(function () {
  function go() {
    ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((k) => {
      const card = document.querySelector('.pcfg[data-k="' + k + '"]'), v = document.getElementById("x-vol-" + k);
      if (!card || !v) return;
      const lab = v.previousElementSibling && v.previousElementSibling.tagName === "LABEL" ? v.previousElementSibling : null;
      const w = document.createElement("div"); w.style.cssText = "grid-column:1/-1";
      const wr = v.nextElementSibling && v.nextElementSibling.tagName !== "LABEL" && v.nextElementSibling.tagName !== "H3" && v.nextElementSibling.tagName !== "P" ? v.nextElementSibling : null;
      w.innerHTML = "<small>مستوى صوت الأذان</small>"; w.appendChild(v); if (wr) w.appendChild(wr);
      if (lab) lab.remove();
      const grid = card.querySelector("div[style*='grid']"); (grid || card).appendChild(w);
    });
    document.querySelectorAll("h3").forEach((h) => { if (h.textContent.indexOf("مستوى صوت الأذان لكل صلاة") === 0) { h.style.display = "none"; const n = h.nextElementSibling; } });
  }
  if (document.readyState !== "loading") go(); else document.addEventListener("DOMContentLoaded", go);
})();
