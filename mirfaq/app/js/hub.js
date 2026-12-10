/* شاشة الأدوات: كل قسم هنا يُفعَّل/يُعطَّل من config.json عن بُعد (المفتاح id) */
const MF_HUB_GROUPS = [
  { id: "daily", title: "عبادة اليوم", icon: "clock", note: "ما يتكرّر كل يوم" },
  { id: "fasting", title: "الصيام", icon: "moon", note: "رمضان والنافلة والقضاء" },
  { id: "quran", title: "القرآن الكريم", icon: "book", note: "قراءة واستماع وختمة" },
  { id: "learn", title: "التعلّم والأدلة", icon: "scale", note: "أحكام وصفة العمل" },
  { id: "time", title: "الوقت والقبلة", icon: "compass", note: "تقويم واتجاه" },
  { id: "progress", title: "تقدّمك", icon: "chart", note: "أرقامك وأوسمتك" },
  { id: "app", title: "التطبيق", icon: "gear", note: "الإعدادات والدعم" },
];

const MF_HUB_QUICK = [
  { href: "settings.html#setc-adhan", icon: "bell", label: "الأذان" },
  { href: "settings.html#setc-notif", icon: "alarm", label: "التذكيرات" },
  { href: "settings.html#setc-prayer", icon: "compass", label: "المواقيت" },
  { href: "settings.html#setc-look", icon: "sun", label: "المظهر" },
  { href: "settings.html#setc-data", icon: "chart", label: "البيانات" },
];

const MF_HUB = [
  { id: "home", group: "daily", href: "index.html", icon: "clock", label: "أوقات الصلاة", desc: "مواقيت اليوم والتنبيهات" },
  { id: "azkar", group: "daily", href: "azkar.html", icon: "book", label: "الأذكار", desc: "الصباح والمساء وما بعد الصلاة" },
  { id: "tasbih", group: "daily", href: "tasbih.html", icon: "beads", label: "السبحة", desc: "عدّاد التسبيح" },
  { id: "plans", group: "daily", href: "plans.html", icon: "check", label: "خططي", desc: "عاداتك وتذكيراتك" },
  { id: "missed", group: "daily", href: "missed-prayers.html", icon: "alarm", label: "الصلوات الفائتة", desc: "سجل القضاء" },
  { id: "fasting", group: "fasting", href: "missed-fasting.html", icon: "cloche", label: "الصيام الفائت", desc: "قضاء الأيام" },
  { id: "nafl", group: "fasting", href: "nafl-fasting.html", icon: "moon", label: "صيام النافلة", desc: "أيام الصيام المستحب وأحاديثها" },
  { id: "nawafel", group: "daily", href: "nawafel.html", icon: "sparkle", label: "السنن والنوافل", desc: "الرواتب والسنن" },
  { id: "donate", group: "daily", href: "donate.html", icon: "hands", label: "الصدقة والتبرع", desc: "ادعم مِرفاق — صدقة جارية" },

  { id: "quran", group: "quran", href: "quran.html", icon: "quran", label: "المصحف الشريف", desc: "القراءة برواية حفص" },
  { id: "tafsir", group: "quran", href: "tafsir.html", icon: "book", label: "المصحف بالتفسير", desc: "الآيات مع التفسير الميسَّر دون اتصال" },
  { id: "quran-audio", group: "quran", href: "quran-audio.html", icon: "headphones", label: "المصحف الصوتي", desc: "استماع وتحميل بأصوات القرّاء" },
  { id: "khatmah", group: "quran", href: "khatmah.html", icon: "bookmark", label: "متابعة الختمة", desc: "وردك وتقدّمك" },
  { id: "names", group: "quran", href: "names.html", icon: "rosette", label: "أسماء الله الحسنى", desc: "٩٩ اسماً بمعانيها" },
  { id: "explore", group: "quran", href: "explore.html", icon: "sparkle", label: "استكشف", desc: "آية وذكر اليوم، خلفيات وحالات للمشاركة" },

  { id: "fiqh", group: "learn", href: "fiqh.html", icon: "scale", label: "فقه الصلاة", desc: "الأحكام خطوة بخطوة" },
  { id: "wudu", group: "learn", href: "wudu.html", icon: "drop", label: "الوضوء", desc: "صفة الوضوء بالترتيب" },
  { id: "hajj", group: "learn", href: "hajj.html", icon: "kaaba", label: "دليل الحج والعمرة", desc: "المناسك مصورة" },
  { id: "mood", group: "learn", href: "mood.html", icon: "hands", label: "دعاء على قدر حالك", desc: "أدعية لكل حال" },

  { id: "hijri", group: "time", href: "hijri.html", icon: "calendar", label: "التقويم الهجري", desc: "التاريخ والمناسبات" },
  { id: "ramadan", group: "fasting", href: "ramadan.html", icon: "crescent_star", label: "إمساكية رمضان", desc: "الإمساك والإفطار" },
  { id: "qibla", group: "time", href: "qibla.html", icon: "compass", label: "اتجاه القبلة", desc: "البوصلة نحو الكعبة" },
  { id: "mosques", group: "time", href: "https://www.google.com/maps/search/%D9%85%D8%B3%D8%AC%D8%AF", icon: "mosque", label: "المساجد القريبة", desc: "يحتاج إنترنت" },

  { id: "stats", group: "progress", href: "stats.html", icon: "chart", label: "الإحصائيات", desc: "سلسلتك وأرقامك" },
  { id: "achievements", group: "progress", href: "achievements.html", icon: "trophy", label: "سجل الإنجازات", desc: "أوسمتك" },
  { id: "profile", group: "progress", href: "profile.html", icon: "user", label: "ملفي وأهدافي", desc: "هدفك اليومي" },
  { id: "cards", group: "progress", href: "cards.html", icon: "gift", label: "بطاقات التهنئة", desc: "شارك التهنئة" },

  { id: "settings", group: "app", href: "settings.html", icon: "gear", label: "الإعدادات", desc: "كل ما يخص التطبيق" },
  { id: "about", group: "app", href: "about.html", icon: "info", label: "عن مِرفاق", desc: "الإصدار والفريق" },
];

document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("hub");
  if (!box) return;
  const off = (window.mfFeatureOn || (() => true));
  const offFlag = (id) => !(window.MIRFAQ_FLAGS && window.MIRFAQ_FLAGS.imsakiya === false && id === "ramadan");
  const visible = MF_HUB.filter((h) => off(h.id) && offFlag(h.id));

  function tile(h) {
    const isNew = h.id === "nafl";
    return '<a class="hub-item' + (isNew ? " hub-item-new" : "") + '" href="' + h.href + '">' +
      '<span class="hub-ic">' + mirfaqIcon(h.icon, 24) + "</span>" +
      '<span class="hub-tx"><span class="hub-lb">' + h.label + (isNew ? '<i class="hub-new">جديد</i>' : "") + "</span>" +
      '<small class="hub-ds">' + h.desc + "</small></span>" +
      '<span class="hub-chv" aria-hidden="true">›</span></a>';
  }

  function render(filter) {
    const q = (filter || "").trim();
    const items = q ? visible.filter((h) => (h.label + " " + h.desc).includes(q)) : visible;
    if (!items.length) {
      box.innerHTML = '<div class="hub-empty">لا توجد أداة بهذا الاسم.</div>';
      return;
    }
    let html = "";
    if (!q) {
      html += '<div class="hub-quick">' + MF_HUB_QUICK.map((k) =>
        '<a class="hub-chip" href="' + k.href + '">' + mirfaqIcon(k.icon, 18) + "<span>" + k.label + "</span></a>").join("") + "</div>";
      html += '<p class="hub-count">' + items.length + " أداة في " +
        MF_HUB_GROUPS.filter((g) => items.some((h) => h.group === g.id)).length + " أقسام</p>";
    }
    MF_HUB_GROUPS.forEach((g) => {
      const rows = items.filter((h) => h.group === g.id);
      if (!rows.length) return;
      html += '<section class="hub-block">' +
        '<div class="hub-sec"><span class="hub-sec-ic">' + mirfaqIcon(g.icon, 18) + "</span>" +
        '<span class="hub-sec-tx"><b>' + g.title + "</b><small>" + g.note + "</small></span>" +
        '<span class="hub-sec-n">' + rows.length + "</span></div>" +
        '<div class="hub-grid">' + rows.map(tile).join("") + "</div></section>";
    });
    if (!q) {
      html += '<div class="hub-about">' +
        '<div class="hub-brand"><img src="Mirfaq.png" alt="" class="hub-logo"><div><b>مِرفاق</b><small>الإصدار ٤٫٥٫١٥</small></div></div>' +
        '<p class="hub-brand-line">تطبيق الصلاة والأذكار — تطوير <b>EL KHALED TECH</b></p>' +
        '<div class="hub-links"><a href="about.html">عن التطبيق</a><a href="support.html">الدعم</a></div>' +
        "</div>";
    }
    box.innerHTML = html;
  }

  render("");
  const inp = document.getElementById("hub-search");
  if (inp) inp.addEventListener("input", () => render(inp.value));
  if (window.mfApply) mfApply(box);
});
