/* بحث في الإعدادات: يعرض البطاقات المطابقة فقط، ويرجّعها كما كانت عند المسح */
(function () {
  function go() {
    const q = document.getElementById("sm-q"), n = document.getElementById("sm-qn");
    const main = document.getElementById("settings-main");
    if (!q || !main || q.dataset.bound) return;
    q.dataset.bound = "1";
    const cards = () => Array.from(main.querySelectorAll(".set-card"));
    let saved = null;
    const norm = (t) => (t || "").toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
    q.addEventListener("input", () => {
      const v = norm(q.value.trim());
      // في الوضع المبسّط: ابحث أيضاً داخل «متقدم» وافتحه
      const adv = document.getElementById("sm-adv");
      if (!v) {
        if (saved) { cards().forEach((c, i) => { c.style.display = saved[i] || ""; }); saved = null; }
        n.textContent = "";
        return;
      }
      if (adv && !adv.open) adv.open = true;
      if (!saved) saved = cards().map((c) => c.style.display);
      let hit = 0;
      cards().forEach((c) => { const ok = norm(c.textContent).includes(v); c.style.display = ok ? "" : "none"; if (ok) hit++; });
      n.textContent = hit ? ("نتائج: " + hit + " بطاقة") : "لا توجد نتائج";
    });
  }
  if (document.readyState !== "loading") setTimeout(go, 80); else document.addEventListener("DOMContentLoaded", () => setTimeout(go, 80));
})();
