/* =========================================
   هيكل الجوال: شريط تبويب سفلي + قائمة "المزيد"
========================================= */
(function () {
    // حجم الخط: صغير/متوسط/كبير — يُطبق فوراً على كل صفحة
    window.mfApplyFontSize = function () {
        try {
            const fs = (loadSettings().fontSize) || "medium";
            document.documentElement.style.fontSize = { small: "14.5px", medium: "16px", large: "18px" }[fs] || "16px";
        } catch (e) {}
    };
    window.mfApplyFontSize();
    window.mfApplyWallpaper = function mfApplyWallpaper(){
  try{
    var ss={};try{ss=JSON.parse(localStorage.getItem("mirfaq.settings")||"{}")||{};}catch(e){}
    /* خلفية المستخدم أولاً، وإن لم يختر شيئاً قط تُطبّق الخلفية الافتراضية من لوحة التحكم */
    var id=("wallpaper" in ss)?(ss.wallpaper||""):(((window.mfRemote||{}).wallpaper||{}).default||"");
    var st=document.getElementById("mf-wp-style");
    if(!/^[a-z0-9-]+$/.test(id))id="";
    if(!id){document.body.classList.remove("has-wp");if(st)st.remove();return;}
    if(!st){st=document.createElement("style");st.id="mf-wp-style";document.head.appendChild(st);}
    st.textContent='body.has-wp{background:linear-gradient(rgba(248,244,233,0.86),rgba(248,244,233,0.86)),url("wp/'+id+'.webp") center/cover no-repeat fixed!important}'+
      'body.dark.has-wp{background:linear-gradient(rgba(6,22,26,0.9),rgba(6,22,26,0.9)),url("wp/'+id+'.webp") center/cover no-repeat fixed!important}';
    document.body.classList.add("has-wp");
  }catch(e){}
};
document.addEventListener("DOMContentLoaded", window.mfApplyWallpaper);
window.addEventListener("mfconfig", window.mfApplyWallpaper);
document.addEventListener("DOMContentLoaded", window.mfApplyFontSize);
    const TABS = [
        { href: "index.html", icon: "mosque", label: "الرئيسية" },
        { href: "azkar.html", icon: "book", label: "الأذكار" },
        { href: "tasbih.html", icon: "beads", label: "السبحة" },
        { href: "quran.html", icon: "quran", label: "المصحف" },
    ];
    const MORE = [
        { href: "tools.html", icon: "star", label: "كل الأدوات" },
        { href: "missed-prayers.html", icon: "clock", label: "الصلوات الفائتة" },
        { href: "donate.html", icon: "hands", label: "الصدقة والتبرع" },
        { href: "quran.html", icon: "quran", label: "المصحف الشريف" },
        { href: "qibla.html", icon: "compass", label: "اتجاه القبلة" },
        { href: "hijri.html", icon: "calendar", label: "التقويم الهجري" },
        { href: "ramadan.html", icon: "moon", label: "إمساكية رمضان" },
        { href: "mood.html", icon: "star", label: "دعاء على قدر حالك" },
        { href: "hajj.html", icon: "kaaba", label: "دليل الحج والعمرة" },
        { href: "names.html", icon: "star", label: "أسماء الله الحسنى" },
        { href: "profile.html", icon: "trophy", label: "ملفي وأهدافي" },
        { href: "plans.html", icon: "check", label: "خططي" },
        { href: "stats.html", icon: "chart", label: "الإحصائيات" },
        { href: "achievements.html", icon: "trophy", label: "سجل الإنجازات" },
        { href: "nawafel.html", icon: "moon", label: "السنن والنوافل" },
        { href: "wudu.html", icon: "drop", label: "الوضوء والمسح على الخفين" },
        { href: "fiqh.html", icon: "quran", label: "تعلّم فقه الصلاة" },
        { href: "missed-fasting.html", icon: "calendar", label: "الصيام الفائت" },
        { href: "about.html", icon: "info", label: "عن مِرفاق" },
    ];
    const page = (location.pathname.split("/").pop() || "index.html") || "index.html";

    document.addEventListener("DOMContentLoaded", () => {
        const SIMPLE = (typeof loadSettings === "function") && !!loadSettings().simpleMode;
        document.body.classList.toggle("simple-mode", SIMPLE);
        const TABS_USE = SIMPLE ? TABS.slice(0, 2) : TABS;
        const MORE_RAW = SIMPLE ? TABS.slice(2).concat(MORE) : MORE;
        const MORE_USE = MORE_RAW.filter((m) => !(window.MIRFAQ_FLAGS && window.MIRFAQ_FLAGS.imsakiya === false && m.href === "ramadan.html"));
        const bar = document.createElement("nav");
        bar.className = "tabbar";
        bar.setAttribute("aria-label", "التنقل");
        let moreActive = MORE_USE.some((m) => m.href === page);
        bar.innerHTML = TABS_USE.map((t) =>
            '<a href="' + t.href + '" class="tab' + (t.href === page ? " active" : "") + '">' +
            mirfaqIcon(t.icon, 24) + '<span>' + t.label + '</span></a>'
        ).join("") +
            '<button class="tab more-tab' + (moreActive ? " active" : "") + '" id="more-tab" type="button">' +
            mirfaqIcon("star", 24) + '<span>المزيد</span></button>';
        document.body.appendChild(bar);
        document.body.classList.add("has-tabbar");

        const sheet = document.createElement("div");
        sheet.className = "more-sheet";
        sheet.id = "more-sheet";
        sheet.innerHTML = '<div class="more-backdrop"></div><div class="more-panel"><div class="more-grip"></div>' +
            MORE_USE.map((m) =>
                '<a href="' + m.href + '" class="more-item' + (m.href === page ? " active" : "") + '">' +
                mirfaqIcon(m.icon, 22) + '<span>' + m.label + '</span></a>'
            ).join("") + '</div>';
        document.body.appendChild(sheet);

        const close = () => sheet.classList.remove("open");
        document.getElementById("more-tab").addEventListener("click", () => sheet.classList.toggle("open"));
        sheet.querySelector(".more-backdrop").addEventListener("click", close);
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

        // تذييل موحّد لكل الصفحات (يستبدل أي تذييل قديم)
        document.querySelectorAll("footer.site-footer, footer.mf-footer").forEach((f) => f.remove());
        if (page !== "adhan-screen.html" && page !== "donate-embed.html") {
            const ft = document.createElement("footer");
            ft.className = "mf-footer";
            ft.innerHTML =
                '<div class="mf-f-brand"><img src="ek-mark.png" alt="" width="44" height="44"><div><strong>الخالد تك</strong><small>El Khaled Tech</small></div></div>' +
                '<p class="mf-f-tag">مِرفاق.. خيرُ رفيقٍ لخيرِ طريق.</p>' +
                '<div class="mf-f-links">' +
                '<a href="https://youtube.com/channel/UCqdxwGAeGjSD1ouSl4U3-Rg" target="_blank" rel="noopener">يوتيوب</a>' +
                '<a href="https://www.tiktok.com/@elkhaled_tech" target="_blank" rel="noopener">تيك توك</a>' +
                '<a href="https://khaledmousa2005.github.io/" target="_blank" rel="noopener">موقع الشركة</a>' +
                '<a href="mailto:elkhaledtech@gmail.com">البريد</a></div>' +
                '<p class="mf-f-copy">&copy; 2026 الخالد تك &middot; مِرفاق &middot; نسخة الويب &middot; <a href="about.html">عن مِرفاق</a> &middot; <a href="support.html">الدعم</a></p>';
            const tb = document.querySelector(".tabbar");
            document.body.insertBefore(ft, tb || null);
        }

        // زر إعدادات سريع في الشريط العلوي على الجوال
        const nav = document.querySelector(".navbar");
        if (nav) {
            const g = document.createElement("a");
            g.href = "settings.html";
            g.className = "nav-gear";
            g.setAttribute("aria-label", "الإعدادات");
            g.innerHTML = mirfaqIcon("gear", 24);
            nav.appendChild(g);
        }
    });
})();
