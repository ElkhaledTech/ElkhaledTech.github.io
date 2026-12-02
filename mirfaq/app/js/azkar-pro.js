/* =========================================
   صفحة الأذكار — عرض مُحسَّن (بطاقات + عدّاد + نسخ + اقتراح الوقت)
   لا يُغيّر نص الأذكار: ينقل العدد إلى شارة ويضيف أدوات تحت كل ذكر.
========================================= */
(function () {
    "use strict";

    var AR = "٠١٢٣٤٥٦٧٨٩";
    function arNum(n) { return String(n).split("").map(function (d) { return AR[+d] || d; }).join(""); }
    function countLabel(n) {
        if (n === 1) return "مرة واحدة";
        if (n === 2) return "مرتين";
        if (n >= 3 && n <= 10) return arNum(n) + " مرات";
        return arNum(n) + " مرة";
    }
    function arDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
    function toNum(s) {
        var t = String(s).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/[^0-9]/g, "");
        return t ? parseInt(t, 10) : null;
    }
    var WORDS = [["مائة", 100], ["مئة", 100], ["مرتين", 2], ["ثلاث", 3], ["أربع", 4], ["خمس", 5], ["ست", 6], ["سبع", 7], ["ثمان", 8], ["تسع", 9], ["عشر", 10], ["واحدة", 1], ["إحدى", 1], ["مرة", 1]];
    function parseTarget(phrase) {
        var n = toNum(phrase);
        if (n) return n;
        for (var i = 0; i < WORDS.length; i++) if (phrase.indexOf(WORDS[i][0]) >= 0) return WORDS[i][1];
        return 1;
    }

    var NUMW = "\\d+|[\\u0660-\\u0669]+|واحدة|إحدى|مرتين|ثلاث|أربع|خمس|ست|سبع|ثمان|تسع|عشر|مائة|مئة";
    var R_TRAIL_PAREN = new RegExp("\\s*\\(([^()]{1,80})\\)\\s*$");
    var R_TRAIL_DASH = new RegExp("\\s*[-–—]\\s*([^-–—<>]{1,80})$");
    var R_ANY = new RegExp("(?:\\s*[-–—]\\s*)?(?:\\(\\s*)?(" + NUMW + ")\\s*مر(?:ة|ات)(?:\\s*\\))?", "i");

    var KEY = "mirfaq.azkar.counts.v1";
    function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    function loadCounts() {
        try {
            var o = JSON.parse(localStorage.getItem(KEY) || "{}");
            if (!o || o.d !== today()) return { d: today(), v: {} };
            if (!o.v) o.v = {};
            return o;
        } catch (e) { return { d: today(), v: {} }; }
    }
    var counts = loadCounts();
    function saveCounts() { try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch (e) { } }

    function keyOf(text) {
        var h = 5381, i = text.length;
        while (i) { h = ((h * 33) ^ text.charCodeAt(i - 1)) >>> 0; i--; }
        return "k" + h.toString(36);
    }

    function textNodes(root) {
        var out = [];
        (function walk(n) {
            for (var c = n.firstChild; c; c = c.nextSibling) {
                if (c.nodeType === 3) { if (c.nodeValue.trim()) out.push(c); }
                else if (c.nodeType === 1) walk(c);
            }
        })(root);
        return out;
    }

    function cleanText(node) {
        var v = node.nodeValue
            .replace(/\(\s*\)/g, "")
            .replace(/[ \t]{2,}/g, " ")
            .replace(/\s+([،؛.,:])/g, "$1");
        node.nodeValue = v;
    }

    /* يستخرج العدد من آخر النص (أو من أوله) ويعيد الهدف وبقية العبارة */
    var R_CNT = new RegExp("(" + NUMW + ")\\s*مر(?:ة|ات)|مرة\\s+واحدة", "i");
    function splitCount(text) {
        var m = text.match(R_CNT);
        if (!m) return null;
        var rest = (text.slice(0, m.index) + " " + text.slice(m.index + m[0].length))
            .replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
        return { target: parseTarget(m[0]), rest: rest };
    }
    function extractCount(body) {
        var nodes = textNodes(body);
        if (!nodes.length) return null;
        var last = nodes[nodes.length - 1], v = last.nodeValue, m, sp;
        m = v.match(R_TRAIL_PAREN);
        if (m) {
            sp = splitCount(m[1]);
            if (sp) { last.nodeValue = v.slice(0, m.index); cleanText(last); return sp; }
        }
        m = v.match(R_TRAIL_DASH);
        if (m) {
            sp = splitCount(m[1]);
            if (sp) { last.nodeValue = v.slice(0, m.index); cleanText(last); return sp; }
        }
        for (var i = nodes.length - 1; i >= 0; i--) {
            var nv = nodes[i].nodeValue;
            var mm = nv.match(R_ANY);
            if (mm) {
                nodes[i].nodeValue = (nv.slice(0, mm.index) + " " + nv.slice(mm.index + mm[0].length));
                cleanText(nodes[i]);
                return { target: parseTarget(mm[0]), rest: "" };
            }
        }
        return null;
    }

    function el(tag, cls, txt) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (txt != null) e.textContent = txt;
        return e;
    }

    function buildCard(node, isLi) {
        var original = node.textContent.replace(/\s+/g, " ").trim();
        var body = el("div", "azk-body");
        while (node.firstChild) body.appendChild(node.firstChild);

        var ext = extractCount(body);
        var target = ext ? ext.target : 1;
        if (ext && ext.rest) body.appendChild(el("span", "azk-rest", " " + ext.rest));

        var card = node;
        if (!isLi) {
            card = el("div", "azk-card");
            node.parentNode.replaceChild(card, node);
        }
        card.classList.add("azk-card");

        var top = el("div", "azk-top");
        if (ext) {
            var badge = el("span", "azk-badge", countLabel(target));
            top.appendChild(badge);
        }
        card.appendChild(top);
        card.appendChild(body);

        var foot = el("div", "azk-foot");
        var copy = el("button", "azk-btn azk-copy", "نسخ");
        copy.type = "button";
        var tap = el("button", "azk-btn azk-tap");
        tap.type = "button";
        var nEl = el("span", "azk-n", "٠");
        var ofEl = el("span", "azk-of", "/" + arNum(target));
        tap.appendChild(nEl);
        tap.appendChild(ofEl);
        foot.appendChild(copy);
        foot.appendChild(tap);
        card.appendChild(foot);

        var key = keyOf(original);
        card.dataset.azkKey = key;
        card.dataset.target = target;

        function paint() {
            var n = counts.v[key] || 0;
            nEl.textContent = arNum(Math.min(n, target));
            tap.classList.toggle("ok", n >= target);
            card.classList.toggle("done", n >= target);
        }
        tap.addEventListener("click", function () {
            var n = counts.v[key] || 0;
            n = n >= target ? 0 : n + 1;
            counts.v[key] = n;
            saveCounts();
            paint();
        });
        copy.addEventListener("click", function () {
            var txt = body.innerText.replace(/\n{3,}/g, "\n\n").trim();
            function done() {
                copy.textContent = "تم النسخ";
                copy.classList.add("ok");
                setTimeout(function () { copy.textContent = "نسخ"; copy.classList.remove("ok"); }, 1400);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).then(done, fallback);
            } else fallback();
            function fallback() {
                try {
                    var ta = document.createElement("textarea");
                    ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
                    document.body.appendChild(ta); ta.select(); document.execCommand("copy");
                    document.body.removeChild(ta); done();
                } catch (e) { }
            }
        });
        paint();
        return { card: card, original: original };
    }

    function enhanceSection(sec) {
        var items = sec.querySelectorAll(".azkar-list > li, .azkar-group > p");
        var built = [];
        for (var i = 0; i < items.length; i++) {
            built.push(buildCard(items[i], items[i].tagName === "LI"));
        }
        // عدد الأذكار في ترويسة القسم
        var n = sec.querySelector(".az-sec-n");
        if (n) n.textContent = arNum(built.length) + " ذكر";
        return built;
    }

    /* التحقق: نص الأذكار يجب أن يبقى كما هو (بدون الشارة/العدد المنقول) */
    function verify(pairs) {
        var bad = [];
        pairs.forEach(function (p) {
            var now = p.card.querySelector(".azk-body").textContent.replace(/\s+/g, " ").trim();
            var orig = p.original.replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
            var badge = p.card.querySelector(".azk-badge");
            var withBadge = badge ? (now + " " + badge.textContent).replace(/\s+/g, " ").trim() : now;
            var norm = function (s) {
                return s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
                    .replace(new RegExp("(" + NUMW + ")\\s*مر(?:ة|ات)|مرة\\s+واحدة", "gi"), " ")
                    .replace(/[\s\-–—،؛.,:()]+/g, " ").trim();
            };
            if (norm(now) !== norm(orig) && norm(withBadge) !== norm(orig)) bad.push({ orig: orig, now: now });
        });
        window.__azkTextDiff = bad;
        if (bad.length) console.warn("[azkar] text diff", bad.length, bad.slice(0, 3));
    }

    function suggest() {
        var h = new Date().getHours();
        var pick = h >= 4 && h < 12 ? ["morning", "أذكار الصباح"]
            : h >= 12 && h < 17 ? ["after-prayer", "أذكار بعد الصلاة"]
                : h >= 17 && h < 22 ? ["evening", "أذكار المساء"]
                    : ["sleep", "أذكار النوم والاستيقاظ"];
        var btn = document.getElementById("az-now");
        var lbl = document.getElementById("az-now-t");
        if (!btn || !lbl) return;
        lbl.textContent = pick[1];
        btn.dataset.t = pick[0];
        btn.hidden = false;
        btn.addEventListener("click", function () { goTo(pick[0]); });
    }

    function goTo(type) {
        var sel = document.getElementById("filter-select");
        if (sel) { sel.value = type; sel.dispatchEvent(new Event("change")); }
        document.querySelectorAll(".az-cat").forEach(function (x) { x.classList.toggle("on", x.dataset.t === type); });
        var target = document.querySelector('section[data-azkar-type="' + type + '"]');
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    document.addEventListener("DOMContentLoaded", function () {
        var pairs = [];
        document.querySelectorAll("section[data-azkar-type]").forEach(function (sec) {
            pairs = pairs.concat(enhanceSection(sec));
        });
        verify(pairs);
        suggest();
        if (typeof mfIcons === "function") mfIcons();
    });
})();
