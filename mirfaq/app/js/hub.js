/* شاشة الأدوات: كل قسم هنا يُفعَّل/يُعطَّل من config.json عن بُعد (المفتاح id) */
const MF_HUB_GROUPS = [
  { id: "daily", title: "عبادتك اليومية" },
  { id: "quran", title: "القرآن الكريم" },
  { id: "learn", title: "التعلّم والأدلة" },
  { id: "time", title: "التقويم والمواسم" },
  { id: "progress", title: "تقدّمك" },
  { id: "app", title: "التطبيق" },
];

const MF_HUB = [
  { id: "home", group: "daily", href: "index.html", icon: "clock", label: "أوقات الصلاة", desc: "مواقيت اليوم والتنبيهات" },
  { id: "azkar", group: "daily", href: "azkar.html", icon: "book", label: "الأذكار", desc: "الصباح والمساء وما بعد الصلاة" },
  { id: "tasbih", group: "daily", href: "tasbih.html", icon: "beads", label: "السبحة", desc: "عدّاد التسبيح" },
  { id: "plans", group: "daily", href: "plans.html", icon: "check", label: "خططي", desc: "عاداتك وتذكيراتك" },
  { id: "missed", group: "daily", href: "missed-prayers.html", icon: "alarm", label: "الصلوات الفائتة", desc: "سجل القضاء" },
  { id: "fasting", group: "daily", href: "missed-fasting.html", icon: "cloche", label: "الصيام الفائت", desc: "قضاء الأيام" },
  { id: "nawafel", group: "daily", href: "nawafel.html", icon: "sparkle", label: "السنن والنوافل", desc: "الرواتب والسنن" },

  { id: "quran", group: "quran", href: "quran.html", icon: "quran", label: "المصحف الشريف", desc: "القراءة برواية حفص" },
  { id: "quran-audio", group: "quran", href: "quran-audio.html", icon: "headphones", label: "المصحف الصوتي", desc: "استماع وتحميل بأصوات القرّاء" },
  { id: "khatmah", group: "quran", href: "khatmah.html", icon: "bookmark", label: "متابعة الختمة", desc: "وردك وتقدّمك" },
  { id: "names", group: "quran", href: "names.html", icon: "rosette", label: "أسماء الله الحسنى", desc: "٩٩ اسماً بمعانيها" },

  { id: "fiqh", group: "learn", href: "fiqh.html", icon: "scale", label: "فقه الصلاة", desc: "الأحكام خطوة بخطوة" },
  { id: "wudu", group: "learn", href: "wudu.html", icon: "drop", label: "الوضوء", desc: "صفة الوضوء بالترتيب" },
  { id: "hajj", group: "learn", href: "hajj.html", icon: "kaaba", label: "دليل الحج والعمرة", desc: "المناسك مصورة" },
  { id: "mood", group: "learn", href: "mood.html", icon: "hands", label: "دعاء على قدر حالك", desc: "أدعية لكل حال" },

  { id: "hijri", group: "time", href: "hijri.html", icon: "calendar", label: "التقويم الهجري", desc: "التاريخ والمناسبات" },
  { id: "ramadan", group: "time", href: "ramadan.html", icon: "crescent_star", label: "إمساكية رمضان", desc: "الإمساك والإفطار" },
  { id: "qibla", group: "time", href: "qibla.html", icon: "compass", label: "اتجاه القبلة", desc: "البوصلة نحو الكعبة" },
  { id: "mosques", group: "time", href: "https://www.google.com/maps/search/%D9%85%D8%B3%D8%AC%D8%AF", icon: "mosque", label: "المساجد القريبة", desc: "يحتاج إنترنت" },

  { id: "stats", group: "progress", href: "stats.html", icon: "chart", label: "الإحصائيات", desc: "سلسلتك وأرقامك" },
  { id: "achievements", group: "progress", href: "achievements.html", icon: "trophy", label: "سجل الإنجازات", desc: "أوسمتك" },
  { id: "profile", group: "progress", href: "profile.html", icon: "user", label: "ملفي وأهدافي", desc: "هدفك اليومي" },
  { id: "cards", group: "progress", href: "cards.html", icon: "gift", label: "بطاقات التهنئة", desc: "شارك التهنئة" },

  { id: "donate", group: "app", href: "donate.html", icon: "hands", label: "الصدقة والتبرع", desc: "ادعم مِرفاق صدقة جارية" },
  { id: "settings", group: "app", href: "settings.html", icon: "gear", label: "الإعدادات", desc: "كل ما يخص التطبيق" },
  { id: "help", group: "app", href: "help.html", icon: "help", label: "الأذان لا يعمل؟", desc: "خطوات الحل" },
  { id: "about", group: "app", href: "about.html", icon: "info", label: "عن مِرفاق", desc: "الإصدار والفريق" },
];

document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("hub");
  if (!box) return;
  const off = (window.mfFeatureOn || (() => true));
  const visible = MF_HUB.filter((h) => off(h.id));

  function render(filter) {
    const q = (filter || "").trim();
    const items = q
      ? visible.filter((h) => (h.label + " " + h.desc).includes(q))
      : visible;
    if (!items.length) {
      box.innerHTML = '<div class="hub-empty">لا توجد أداة بهذا الاسم.</div>';
      return;
    }
    let html = "";
    MF_HUB_GROUPS.forEach((g) => {
      const rows = items.filter((h) => h.group === g.id);
      if (!rows.length) return;
      html += '<h3 class="hub-sec">' + g.title + "</h3>" +
        '<div class="hub-grid">' +
        rows.map((h) =>
          '<a class="hub-item" href="' + h.href + '">' +
          '<span class="hub-ic">' + mirfaqIcon(h.icon, 26) + "</span>" +
          '<span class="hub-tx"><span class="hub-lb">' + h.label + "</span>" +
          '<small class="hub-ds">' + h.desc + "</small></span></a>").join("") +
        "</div>";
    });
    box.innerHTML = html;
  }

  render("");
  const inp = document.getElementById("hub-search");
  if (inp) inp.addEventListener("input", () => render(inp.value));
  if (window.mfApply) mfApply(box);
});
