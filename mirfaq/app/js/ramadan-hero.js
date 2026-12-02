/* عدّاد رمضان: أيام وساعات حتى أول يوم من رمضان (تقويم أم القرى مع ضبط الهجري من الإعدادات)، وفي رمضان عدّاد الإفطار */
document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("ram-hero"); if (!box) return;
  const $ = (id) => document.getElementById(id);
  const ar = (x) => (typeof arDigits === "function" ? arDigits(String(x)) : String(x));
  const pad = (n) => String(n).padStart(2, "0");
  let target = null, mode = "until", label = "";
  try {
    const h0 = hijriParts(0);
    if (h0.month === 9) {
      mode = "iftar";
      $("ram-h-title").textContent = "رمضان كريم";
      $("ram-h-sub").textContent = "اليوم " + ar(h0.day) + " من رمضان " + ar(h0.year) + " هـ";
    } else {
      for (let i = 1; i <= 400; i++) {
        const h = hijriParts(i);
        if (h.month === 9 && h.day === 1) { const d = new Date(); d.setHours(0, 0, 0, 0); target = new Date(d.getTime() + i * 86400000); label = h.year; break; }
      }
      if (target) {
        const dt = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(target);
        $("ram-h-title").textContent = "باقي على رمضان " + ar(label);
        $("ram-h-sub").textContent = "أول أيام الشهر المتوقع: " + dt;
      }
    }
  } catch (e) {}
  const set = (id, v) => { const el = $(id); if (!el) return; const t = String(v); if (el.dataset.v !== t) { el.dataset.v = t; el.textContent = t; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); } };
  const tick = () => {
    let ms = 0, prefix = "";
    if (mode === "iftar") {
      try {
        const pt = computePrayerTimes(new Date()); const now = new Date();
        if (now < pt.maghrib) { ms = pt.maghrib - now; prefix = "باقي على الإفطار"; } else { ms = 0; prefix = "تقبّل الله صيامكم"; }
        if (now < pt.fajr) { ms = pt.fajr - now; prefix = "باقي على الإمساك"; }
      } catch (e) {}
    } else if (target) { ms = Math.max(0, target - new Date()); }
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    set("ram-d", mode === "iftar" ? "" : ar(d)); set("ram-hh", ar(pad(h))); set("ram-mm", ar(pad(m))); set("ram-ss", ar(pad(sec)));
    $("ram-days-cell").style.display = mode === "iftar" ? "none" : "";
    if (prefix) $("ram-h-note").textContent = prefix;
  };
  tick(); setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
});
