/* =========================================
   «هل صليت؟» — نسخة الويب
   سؤال داخل الصفحة بعد ٢٥ دقيقة من دخول الوقت حتى يسجّل المستخدم الصلاة.
   الويب لا يعمل في الخلفية مثل التطبيق، فالسؤال يظهر ما دامت الصفحة مفتوحة.
   عدد الأسئلة: مرتان إن كان بين الصلاتين أقل من ٣ ساعات، وثلاث إن كان أطول.
========================================= */
(function () {
  if (window.__mfNagWeb) return;
  window.__mfNagWeb = true;

  var FIRST_MIN = 25;    /* أول سؤال بعد الأذان */
  var REPEAT_MIN = 20;   /* المدة قبل إعادة السؤال */
  var SNOOZE_MIN = 15;   /* التأجيل */
  var DUA_MS = 5000;     /* إغلاق كارت الدعاء تلقائياً */
  var STORE = "mirfaq.nagWeb";
  var ORDER = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

  var DUAS = [
    "اللهم أعني على ذكرك وشكرك وحسن عبادتك",
    "أستغفر الله، أستغفر الله، أستغفر الله. اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام",
    "اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً",
    "رب اجعلني مقيم الصلاة ومن ذريتي، ربنا وتقبل دعاء",
    "اللهم تقبل منا إنك أنت السميع العليم"
  ];
  var CHEERS = ["جزاك الله خيراً", "أثابك الله", "تقبل الله منك", "أحسن الله إليك، حافظ على صلاتك"];

  var CSS = [
    ".mfn-ov{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,20,16,.62);animation:mfnFade .22s ease both}",
    ".mfn-ov.out{animation:mfnFadeOut .2s ease both}",
    ".mfn-card{position:relative;width:100%;max-width:330px;border-radius:24px;padding:20px 16px 14px;text-align:center;overflow:hidden;background:linear-gradient(165deg,#127454 0%,#0b4f3a 58%,#07352a 100%);color:#fff;box-shadow:0 22px 60px rgba(0,0,0,.55),0 0 0 1px rgba(233,196,106,.25) inset;animation:mfnIn .3s cubic-bezier(.2,.9,.3,1.2) both;font-family:'Cairo',system-ui,sans-serif}",
    ".mfn-card:after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,rgba(233,196,106,0),rgba(233,196,106,.85),rgba(233,196,106,0))}",
    ".mfn-x{position:absolute;top:8px;left:8px;width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:18px;line-height:1;font-family:inherit;cursor:pointer;z-index:2}",
    ".mfn-kicker{font-size:.63rem;font-weight:700;letter-spacing:.13em;color:rgba(233,196,106,.85);margin:2px 0 0}",
    ".mfn-star{width:56px;height:56px;margin:6px auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,rgba(233,196,106,.38),rgba(233,196,106,.05));box-shadow:0 0 0 2px rgba(233,196,106,.35)}",
    ".mfn-star svg{width:34px;height:34px;fill:#e9c46a}",
    ".mfn-title{font-size:1.06rem;font-weight:800;margin:0 0 8px;line-height:1.55;color:#fff}",
    ".mfn-dua-box{background:rgba(255,255,255,.07);border:1px solid rgba(233,196,106,.24);border-radius:15px;padding:9px 10px 8px;margin:0 0 10px}",
    ".mfn-dua{font-size:.85rem;font-weight:700;color:#eecb75;line-height:1.85;margin:0}",
    ".mfn-sub{font-size:.79rem;color:rgba(255,255,255,.84);margin:0 0 12px;line-height:1.7}",
    ".mfn-btn{display:block;width:100%;border:0;border-radius:15px;padding:12px;font:inherit;font-weight:800;font-size:.95rem;cursor:pointer;margin-bottom:8px}",
    ".mfn-yes{background:linear-gradient(135deg,#e9c46a,#c9a24a);color:#07352a}",
    ".mfn-no{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.22);font-weight:700;font-size:.85rem}",
    ".mfn-no[disabled]{opacity:.6;cursor:default}",
    "@keyframes mfnFade{from{opacity:0}to{opacity:1}}",
    "@keyframes mfnFadeOut{to{opacity:0}}",
    "@keyframes mfnIn{from{opacity:0;transform:translateY(22px) scale(.94)}to{opacity:1;transform:none}}"
  ].join("");

  function injectCss() {
    if (document.getElementById("mfn-css")) return;
    var s = document.createElement("style");
    s.id = "mfn-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function st() { try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) {} }
  function nm(k) { return (typeof prayerName === "function") ? prayerName(k) : k; }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  /* أحدث صلاة دخل وقتها ومضى عليها ٢٥ دقيقة على الأقل، ولم تُسجَّل بعد */
  function due() {
    if (typeof getCurrentAndNext !== "function" || typeof loadLog !== "function") return null;
    var r = getCurrentAndNext();
    if (!r || !r.times) return null;
    var now = Date.now(), out = null;
    ORDER.forEach(function (k) {
      var t = r.times[k];
      if (!t) return;
      if (now - t.getTime() >= FIRST_MIN * 60000) out = { key: k, at: t.getTime() };
    });
    if (!out) return null;
    var log = loadLog(), day = todayKey();
    if (log && log[day] && log[day][out.key]) return null;
    /* لا نسأل عن صلاة انتهى وقتها ودخلت التي بعدها */
    var nx = ORDER[ORDER.indexOf(out.key) + 1];
    if (nx && r.times[nx] && now >= r.times[nx].getTime()) return null;
    var nextAt = (nx && r.times[nx]) ? r.times[nx].getTime() : out.at + 3 * 3600000;
    out.gapMin = Math.round((nextAt - out.at) / 60000);
    out.nextKey = nx || null;
    out.nextAt = nextAt;
    return out;
  }

  function shouldShow(d) {
    var s = st(), k = todayKey() + "|" + d.key;
    var rec = s[k] || { n: 0, t: 0 };
    var max = d.gapMin >= 180 ? 3 : 2;
    if (rec.n >= max) return false;
    if (rec.until && Date.now() < rec.until) return false;
    if (rec.t && Date.now() - rec.t < REPEAT_MIN * 60000) return false;
    return true;
  }
  function mark(d, extra) {
    var s = st(), k = todayKey() + "|" + d.key;
    var rec = s[k] || { n: 0, t: 0 };
    rec.n = (rec.n || 0) + 1; rec.t = Date.now();
    if (extra && extra.until) rec.until = extra.until;
    s[k] = rec; put(s);
  }

  var overlay = null;
  function close() {
    if (!overlay) return;
    var o = overlay; overlay = null;
    o.classList.add("out");
    setTimeout(function () { if (o && o.parentNode) o.parentNode.removeChild(o); }, 200);
  }

  function duaCard(key, box) {
    var s = st(), i = (s.__i || 0);
    var dua = DUAS[i % DUAS.length], cheer = CHEERS[i % CHEERS.length];
    s.__i = i + 1; put(s);
    box.innerHTML = "";
    var k = document.createElement("p"); k.className = "mfn-kicker"; k.textContent = "تم التسجيل";
    var t = document.createElement("h3"); t.className = "mfn-title"; t.textContent = "تم تسجيل صلاة " + nm(key);
    var db = document.createElement("div"); db.className = "mfn-dua-box";
    var dd = document.createElement("p"); dd.className = "mfn-dua"; dd.textContent = dua;
    db.appendChild(dd);
    var sb = document.createElement("p"); sb.className = "mfn-sub"; sb.textContent = cheer;
    box.appendChild(k); box.appendChild(t); box.appendChild(db); box.appendChild(sb);
    /* الإغلاق بالنقر على الكارت، بعد دورة الحدث الحالية حتى لا يغلقه نقر «صليت» نفسه */
    setTimeout(function () { box.onclick = close; }, 0);
    clearTimeout(window.__mfnT);
    window.__mfnT = setTimeout(close, DUA_MS);
  }

  function show(d) {
    if (overlay) return;
    injectCss();
    overlay = document.createElement("div");
    overlay.className = "mfn-ov";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    var card = document.createElement("div"); card.className = "mfn-card";
    var x = document.createElement("button");
    x.type = "button"; x.className = "mfn-x"; x.textContent = "×"; x.setAttribute("aria-label", "إغلاق");
    x.onclick = close;

    var box = document.createElement("div");
    var k = document.createElement("p"); k.className = "mfn-kicker"; k.textContent = "تذكير الصلاة";
    var star = document.createElement("div"); star.className = "mfn-star";
    star.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 16.1 6.2 19.6l1.6-6.5L2.7 8.7l6.7-.5z"/></svg>';
    var t = document.createElement("h3"); t.className = "mfn-title";
    t.textContent = "هل صليت " + nm(d.key) + "؟";
    var sub = document.createElement("p"); sub.className = "mfn-sub";
    sub.textContent = "مضى أكثر من " + ar(FIRST_MIN) + " دقيقة على الأذان، وسجّل صلاتك لتحافظ على سلسلتك.";

    var yes = document.createElement("button");
    yes.type = "button"; yes.className = "mfn-btn mfn-yes"; yes.textContent = "صليت";
    var no = document.createElement("button");
    no.type = "button"; no.className = "mfn-btn mfn-no";
    var leftMin = Math.round((d.nextAt - Date.now()) / 60000);
    if (leftMin <= SNOOZE_MIN) {
      no.textContent = "مفيش تأجيل — " + (d.nextKey ? "صلاة " + nm(d.nextKey) + " قربت" : "الوقت قرب يخلص");
      no.disabled = true;
    } else {
      no.textContent = "ذكّرني بعد " + ar(SNOOZE_MIN) + " دقيقة";
    }

    yes.onclick = function () {
      try {
        var log = loadLog(), day = todayKey();
        if (!log[day]) log[day] = {};
        log[day][d.key] = "صليت";
        saveLog(log);
        if (typeof restoreTodayButtons === "function") restoreTodayButtons();
        if (typeof isNativeApp === "function" && isNativeApp() && window.MirfaqAndroid && MirfaqAndroid.markPrayerDone) {
          try { MirfaqAndroid.markPrayerDone(day, d.key); } catch (e) {}
        }
      } catch (e) {}
      var s = st(), kk = todayKey() + "|" + d.key; s[kk] = { n: 99, t: Date.now() }; put(s);
      duaCard(d.key, box);
    };
    no.onclick = function () {
      mark(d, { until: Date.now() + SNOOZE_MIN * 60000 });
      close();
    };

    box.appendChild(k); box.appendChild(star); box.appendChild(t); box.appendChild(sub);
    box.appendChild(yes); box.appendChild(no);
    card.appendChild(x); card.appendChild(box);
    overlay.appendChild(card);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
    mark(d);
  }

  function tick() {
    if (document.hidden || overlay) return;
    /* لا نزاحم نافذة لوحة التحكم أو شاشة أول تشغيل */
    if (document.getElementById("mf-popup") || document.querySelector(".fr-back, .mf-firstrun, #mf-firstrun")) return;
    var d = due();
    if (!d || !shouldShow(d)) return;
    show(d);
  }

  function start() {
    setTimeout(tick, 4000);
    setInterval(tick, 60000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
