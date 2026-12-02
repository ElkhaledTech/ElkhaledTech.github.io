/* =========================================
   صيام النافلة: محرّك أيام الصيام المستحب وأحاديثها
   مصدر واحد يستخدمه التطبيق (تذكير «هل صليت؟») وصفحة صيام النافلة،
   فلا يختلف نصّ حديث ولا يوم بين الشاشتين.
   كل حديث بنصّه ومصدره ودرجته؛ وما لم يثبت نصّه لم يُدرج.
========================================= */
(function () {
    var H = {
        ramadan1: {
            label: "أول رمضان", kind: "season",
            hadith: "«مَن صام رمضانَ إيماناً واحتساباً غُفِر له ما تقدَّم من ذنبِه»",
            src: "متفق عليه"
        },
        shawwal6: {
            label: "من الست من شوّال", kind: "season",
            hadith: "«مَن صام رمضانَ ثم أتبَعَه ستّاً من شوّال كان كصيام الدهر»",
            src: "رواه مسلم"
        },
        arafah: {
            label: "صيام يوم عرفة", kind: "season",
            hadith: "«صيامُ يومِ عرفةَ أحتسبُ على الله أن يُكفِّر السنةَ التي قبله والسنةَ التي بعده»",
            src: "رواه مسلم"
        },
        ashura: {
            label: "صيام عاشوراء", kind: "season",
            hadith: "«صيامُ يومِ عاشوراءَ أحتسبُ على الله أن يُكفِّر السنةَ التي قبله»",
            src: "رواه مسلم"
        },
        tasua: {
            label: "صيام تاسوعاء", kind: "season",
            hadith: "«لئن بقيتُ إلى قابلٍ لأصومنَّ التاسع»",
            src: "رواه مسلم"
        },
        dhulhijjah: {
            label: "من عشر ذي الحجة", kind: "season",
            hadith: "«ما من أيامٍ العملُ الصالحُ فيها أحبُّ إلى اللهِ من هذه الأيام»",
            src: "رواه البخاري"
        },
        muharram: {
            label: "من شهر الله المحرَّم", kind: "month",
            hadith: "«أفضلُ الصيامِ بعد رمضان شهرُ اللهِ المحرَّم»",
            src: "رواه مسلم"
        },
        shaban: {
            label: "من شعبان", kind: "month",
            hadith: "«كان يصوم شعبانَ إلا قليلاً»",
            src: "رواه مسلم"
        },
        white: {
            label: "من الأيام البيض", kind: "month",
            hadith: "«أوصاني خليلي بثلاث: صيام ثلاثة أيام من كل شهر، وركعتي الضحى، وأن أوتر قبل أن أنام»",
            src: "متفق عليه"
        },
        mon: {
            label: "صيام الاثنين", kind: "week",
            hadith: "«ذاك يومٌ وُلدتُ فيه، وأُنزل عليَّ فيه»",
            src: "رواه مسلم"
        },
        thu: {
            label: "صيام الخميس", kind: "week",
            hadith: "«تُعرض الأعمالُ يومَ الاثنين والخميس، فأحبُّ أن يُعرض عملي وأنا صائم»",
            src: "رواه الترمذي وقال: حسن"
        }
    };
    var ORDER = ["ramadan1", "shawwal6", "arafah", "ashura", "tasua", "white", "dhulhijjah", "muharram", "shaban", "mon", "thu"];
    var DOW = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

    function hijriOffset() {
        try { return (typeof loadSettings === "function" ? (loadSettings().hijriOffset || 0) : 0); } catch (e) { return 0; }
    }
    var _f = null;
    function hijri(date) {
        try {
            if (!_f) {
                try { _f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }); }
                catch (e) { _f = new Intl.DateTimeFormat("en-u-ca-islamic", { day: "numeric", month: "numeric", year: "numeric" }); }
            }
            var d = new Date(date.getTime() + hijriOffset() * 86400000);
            var p = {};
            _f.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
            return { d: +p.day, m: +p.month, y: +p.year };
        } catch (e) { return null; }
    }

    /* نوع الصيام المستحب في يوم معيّن، أو null */
    function info(date) {
        var h = hijri(date);
        if (!h || !h.d || !h.m) return null;
        var dow = date.getDay(), m = h.m, d = h.d;
        var out = null;
        if (m === 10 && d === 1) return null;                        /* عيد الفطر */
        if (m === 12 && d >= 10 && d <= 13) return null;              /* الأضحى وأيام التشريق */
        if (m === 9 && d === 1) out = "ramadan1";
        else if (m === 9) return null;                               /* رمضان فرض لا نافلة */
        else if (m === 10 && d >= 2 && d <= 7) out = "shawwal6";
        else if (m === 12 && d === 9) out = "arafah";
        else if (m === 1 && d === 10) out = "ashura";
        else if (m === 1 && d === 9) out = "tasua";
        else if (d >= 13 && d <= 15) out = "white";
        else if (m === 12 && d <= 8) out = "dhulhijjah";
        else if (m === 1) out = "muharram";
        else if (m === 8) out = "shaban";
        else if (dow === 1) out = "mon";
        else if (dow === 4) out = "thu";
        if (!out) return null;
        var hh = H[out];
        var label = hh.label;
        if (out === "white" && (dow === 1 || dow === 4)) label += " (ويوم " + DOW[dow] + ")";
        return { key: out, label: label, hadith: hh.hadith, src: hh.src, kind: hh.kind, hijri: h, dow: dow };
    }

    /* الأيام القادمة (بما فيها اليوم إن كان صياماً) */
    var __upC = { k: "", v: null };
    function upcoming(fromDate, count, opts) {
        opts = opts || {};
        var out = [], start = new Date(fromDate.getTime());
        start.setHours(12, 0, 0, 0);
        var off = 0; try { off = (typeof loadSettings === "function" ? (loadSettings().hijriOffset || 0) : 0); } catch (e) {}
        var ck = start.getFullYear() + "-" + start.getMonth() + "-" + start.getDate() + "|" + (count || 8) + "|" + off;
        if (__upC.k === ck) return __upC.v;
        for (var i = 0; i < 120 && out.length < (count || 8); i++) {
            var d = new Date(start.getTime() + i * 86400000);
            var it = info(d);
            if (it) out.push({ date: d, info: it });
        }
        __upC = { k: ck, v: out };
        return out;
    }

    /* أيام الشهر الهجري الحالي المستحبة */
    function monthDays(refDate) {
        var base = new Date(refDate.getTime()); base.setHours(12, 0, 0, 0);
        var h = hijri(base);
        if (!h) return { hijri: null, days: [] };
        var days = [];
        for (var k = 0; k < 40; k++) {
            var d = new Date(base.getTime() + (k - 15) * 86400000);
            var hd = hijri(d);
            if (!hd || hd.m !== h.m || hd.y !== h.y) continue;
            var it = info(d);
            if (it) days.push({ date: d, info: it });
        }
        days.sort(function (a, b) { return a.date - b.date; });
        return { hijri: h, days: days };
    }

    function isFast(date) { return !!info(date); }

    function labelFor(date) {
        var i = info(date);
        return i ? i.label : "";
    }

    window.MF_NAFL = {
        HADITHS: H, ORDER: ORDER, DOW: DOW,
        hijri: hijri, info: info, upcoming: upcoming, monthDays: monthDays,
        isFast: isFast, labelFor: labelFor
    };
})();
