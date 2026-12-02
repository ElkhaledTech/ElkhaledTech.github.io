/* صفحة صيام النافلة: تعتمد محرّك js/nafl.js نفسه الذي يستخدمه تذكير «هل صليت؟» */
document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);
    if (!window.MF_NAFL || !$("nf-list")) return;
    const N = window.MF_NAFL;
    const ar = (x) => (typeof arDigits === "function" ? arDigits(String(x)) : String(x));
    const K = "mirfaq.nafl";
    const MS = 86400000;

    function load() {
        let o = {};
        try { o = JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { o = {}; }
        return { days: o.days || {}, dawud: !!o.dawud, dawudFrom: o.dawudFrom || null };
    }
    function save(st) { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
    function dayKey(d) {
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function longDate(d) { return d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" }); }
    function hijriStr(h) {
        let mn = "";
        try { mn = (typeof HJ_MONTHS !== "undefined" && HJ_MONTHS[h.m - 1]) ? HJ_MONTHS[h.m - 1] : ""; } catch (e) {}
        return ar(h.d) + " " + mn + " " + ar(h.y) + " هـ";
    }
    function daysBetween(a, b) {
        const x = new Date(a.getFullYear(), a.getMonth(), a.getDate());
        const y = new Date(b.getFullYear(), b.getMonth(), b.getDate());
        return Math.round((y - x) / MS);
    }
    function render() {
        const st = load();
        const today = new Date(); today.setHours(12, 0, 0, 0);

        /* ---- البطاقة العلوية ---- */
        const ups = N.upcoming(today, 1);
        const first = ups[0];
        if (first) {
            const diff = daysBetween(today, first.date);
            $("nf-hero-w").textContent = diff === 0 ? "اليوم" : "أقرب يوم صيام مستحب";
            $("nf-hero-d").textContent = longDate(first.date);
            $("nf-hero-h").textContent = hijriStr(first.info.hijri);
            $("nf-hero-chip").textContent = first.info.label + (diff === 0 ? "" : diff === 1 ? " · غداً" : " · بعد " + ar(diff) + " أيام");
            $("nf-hero-had").textContent = first.info.hadith;
            $("nf-hero-src").textContent = first.info.src;
        }

        /* ---- قائمة الأيام القادمة ---- */
        const list = N.upcoming(today, 10);
        let html = "";
        list.forEach((u) => {
            const diff = daysBetween(today, u.date);
            const when = diff === 0 ? "اليوم" : diff === 1 ? "غداً" : longDate(u.date);
            html += '<li><details class="nf-item"><summary>'
                + '<span class="nf-dot"></span>'
                + '<span class="nf-when">' + when + '<small>' + hijriStr(u.info.hijri) + "</small></span>"
                + '<span class="nf-type">' + u.info.label + "</span>"
                + '</summary><div class="nf-body"><p>' + u.info.hadith + "</p><small>" + u.info.src + "</small></div></details></li>";
        });
        $("nf-list").innerHTML = html || '<li class="cal-note">لا توجد أيام صيام مستحبة قريبة.</li>';

        /* ---- أيام الشهر ---- */
        const md = N.monthDays(today);
        if (md.hijri) {
            let mname = "";
            try { mname = (typeof HJ_MONTHS !== "undefined" && HJ_MONTHS[md.hijri.m - 1]) || ""; } catch (e) {}
            $("nf-month-title").textContent = mname + " " + ar(md.hijri.y) + " هـ";
        }
        let chips = "";
        md.days.forEach((d) => {
            const isT = dayKey(d.date) === dayKey(today);
            chips += '<div class="nf-mchip' + (isT ? " today" : "") + '"><b>' + ar(d.info.hijri.d) + "</b><span>"
                + d.info.label.replace("من ", "") + "</span><span>" + d.date.toLocaleDateString("ar-EG", { weekday: "short" }) + "</span></div>";
        });
        $("nf-month").innerHTML = chips || '<p class="cal-note">لا توجد أيام صيام مستحبة في هذا الشهر.</p>';

        /* ---- السجل ---- */
        const tk = dayKey(today);
        const logged = Object.keys(st.days).filter((k) => st.days[k]);
        const inMonth = logged.filter((k) => {
            const h = N.hijri(new Date(k + "T12:00:00"));
            return h && md.hijri && h.m === md.hijri.m && h.y === md.hijri.y;
        }).length;
        const inYear = logged.filter((k) => k.slice(0, 4) === String(today.getFullYear())).length;
        $("nf-st-month").textContent = ar(inMonth);
        $("nf-st-total").textContent = ar(logged.length);
        $("nf-st-year").textContent = ar(inYear);

        const isLogged = !!st.days[tk];
        const btn = $("nf-today-btn");
        btn.textContent = isLogged ? "إلغاء تسجيل اليوم" : "سجّل صيام اليوم";
        btn.classList.toggle("neutral", isLogged);
        const tInfo = N.info(today);
        $("nf-today-note").textContent = tInfo
            ? "اليوم من أيام " + tInfo.label + "."
            : "اليوم ليس من أيام الصيام المستحب المعتادة، ويمكنك تسجيله إن صمت تطوّعاً.";

        let dots = "";
        for (let i = 13; i >= 0; i--) {
            const d = new Date(today.getTime() - i * MS);
            const k = dayKey(d);
            const cls = "nf-day" + (st.days[k] ? " done" : "") + (N.isFast(d) ? " fast" : "");
            dots += '<div class="' + cls + '" title="' + longDate(d) + '">' + ar(d.getDate()) + "</div>";
        }
        $("nf-days").innerHTML = dots;

        /* ---- الأحاديث ---- */
        if (!$("nf-refs").dataset.done) {
            let r = "";
            N.ORDER.forEach((k) => {
                const h = N.HADITHS[k]; if (!h) return;
                r += '<div class="nf-ref-item"><h4>' + h.label + "</h4><p>" + h.hadith + "</p><small>" + h.src + "</small></div>";
            });
            $("nf-refs").innerHTML = r;
            $("nf-refs").dataset.done = "1";
        }

        /* ---- الأحداث ---- */
        $("nf-today-btn").onclick = () => {
            const s2 = load();
            const k = dayKey(new Date());
            if (s2.days[k]) delete s2.days[k]; else s2.days[k] = 1;
            save(s2); render();
        };
    }

    render();
});
