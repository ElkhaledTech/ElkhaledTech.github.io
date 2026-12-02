/* خلفيات التطبيق: قائمة التصاميم + منتقي الإعدادات.
   التطبيق على الصفحات يتم من shell.js (mfApplyWallpaper) قراءةً من mirfaq.settings.wallpaper */
const MF_WALLPAPERS = [
  { id: "01-nujum-hindasiya", name: "نجوم هندسية" },
  { id: "02-fajr-sharq", name: "فجر مشرق" },
  { id: "03-layl-hilal", name: "ليل وهلال" },
  { id: "04-tasbih-khat", name: "تسبيح بخط عربي" },
  { id: "05-mihrab-aj", name: "محراب" },
  { id: "06-rub-alhizb", name: "ربع الحزب" },
  { id: "07-hizam-kaaba", name: "حزام الكعبة" },
  { id: "08-ghurub-samt", name: "غروب هادئ" },
  { id: "09-shabaka-aj", name: "شباك مشربية" },
  { id: "10-fawanis", name: "فوانيس" },
  { id: "11-basmala", name: "البسملة" },
  { id: "12-qubba-khadra", name: "القبة الخضراء" },
  { id: "13-hudud-thahab", name: "حدود ذهبية" },
  { id: "14-shamsa", name: "شمسة" },
  { id: "15-aghsan-hamd", name: "أغصان" },
  { id: "16-manazil-qamar", name: "منازل القمر" },
  { id: "17-girih-maghribi", name: "زخرفة مغربية" },
  { id: "18-dua-samawat", name: "دعاء السماوات" },
  { id: "19-najm-hawa", name: "نجم الهوى" },
  { id: "20-salam-aj", name: "سلام" },
];

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("wp-grid");
  if (!grid) return;

  function current() {
    try { const u = (JSON.parse(localStorage.getItem("mirfaq.settings") || "{}")).wallpaper; if (u) return u; } catch (e) {}
    try { const d = window.mfRemote && mfRemote.wallpaper && mfRemote.wallpaper.default; if (d) return d; } catch (e) {}
    return "";
  }

  function render() {
    const cur = current();
    let html = '<button type="button" class="wp-opt wp-none' + (cur ? "" : " on") + '" data-wp="">' +
      '<span class="wp-x">✕</span><span>بدون خلفية</span></button>';
    html += MF_WALLPAPERS.map((w) =>
      '<button type="button" class="wp-opt' + (cur === w.id ? " on" : "") + '" data-wp="' + w.id + '">' +
      '<img src="wp/thumbs/' + w.id + '.webp" alt="' + w.name + '" loading="lazy">' +
      "<span>" + w.name + "</span></button>").join("");
    grid.innerHTML = html;
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".wp-opt");
    if (!b) return;
    const id = b.dataset.wp;
    if (typeof loadSettings === "function" && typeof saveSettings === "function") {
      const s = loadSettings();
      s.wallpaper = id;
      saveSettings(s);
    } else {
      try {
        const s = JSON.parse(localStorage.getItem("mirfaq.settings") || "{}");
        s.wallpaper = id;
        localStorage.setItem("mirfaq.settings", JSON.stringify(s));
      } catch (err) {}
    }
    if (typeof mfApplyWallpaper === "function") mfApplyWallpaper();
    render();
  });

  render();
});
