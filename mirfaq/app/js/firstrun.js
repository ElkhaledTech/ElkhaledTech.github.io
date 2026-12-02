/* مِرفاق 4.3.4 — تدفّق الأذونات أول تشغيل + بانر الرئيسية + تفعيل الأذان
   يظهر للمستخدم خطوة بخطوة بدل ما يبحث في الإعدادات.
   لا يغيّر أي إعداد محفوظ إلا عند ضغط المستخدم نفسه. */
(function () {
  if (window.mfFirstRun) return;
  var CSS = ''
    + '.fr-banner{display:flex;gap:10px;align-items:flex-start;background:linear-gradient(135deg,#fff6e5,#fdf0d5);border:1.5px solid #e0b96a;border-radius:18px;padding:12px 14px;margin:10px 0 4px;box-shadow:0 4px 14px rgba(180,140,60,.12)}'
    + 'body.dark .fr-banner{background:linear-gradient(135deg,#2a2415,#221d10);border-color:#7a6330}'
    + '.fr-banner b{display:block;font-size:.98rem;line-height:1.7;color:#7a5a15}'
    + 'body.dark .fr-banner b{color:#e9c46a}'
    + '.fr-banner p{margin:2px 0 0;font-size:.82rem;line-height:1.7;opacity:.85}'
    + '.fr-banner button{margin-top:8px;background:#0b6b4f!important;color:#fff!important;border:0!important;border-radius:12px;padding:10px 16px;font-family:inherit;font-weight:800;font-size:.86rem;appearance:none;-webkit-appearance:none;box-shadow:0 6px 16px rgba(11,107,79,.28);cursor:pointer}'
    + '.fr-act{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#0b6b4f,#128a63);color:#fff;border-radius:18px;padding:12px 14px;margin:10px 0 4px}'
    + '.fr-act>div{flex:1;min-width:0}'
    + '.fr-act b{font-size:.95rem;line-height:1.6}'
    + '.fr-act p{margin:2px 0 0;font-size:.8rem;opacity:.9;line-height:1.6}'
    + '.fr-act button{margin-inline-start:auto;background:#fff!important;color:#0b6b4f!important;border:0!important;border-radius:12px;padding:11px 18px;font-family:inherit;font-weight:800;font-size:.88rem;white-space:nowrap;appearance:none;-webkit-appearance:none;box-shadow:0 6px 16px rgba(0,0,0,.22);cursor:pointer}'
    + '.fr-act button:active{transform:scale(.97)}'
    + '.fr-back{position:fixed;inset:0;background:rgba(4,22,18,.6);z-index:9998;display:flex;align-items:center;justify-content:center;padding:18px}'
    + '.fr-card{width:100%;max-width:360px;background:#fffdf8;color:#12332b;border-radius:22px;padding:20px 18px 16px;box-shadow:0 18px 50px rgba(0,0,0,.35)}'
    + 'body.dark .fr-card{background:#0c2a25;color:#f3ecd8}'
    + '.fr-card h3{margin:0 0 4px;font-size:1.1rem;color:#0b6b4f}'
    + 'body.dark .fr-card h3{color:#e6c878}'
    + '.fr-card .fr-step{font-size:.86rem;opacity:.7;margin:0 0 10px}'
    + '.fr-card .fr-desc{font-size:.9rem;line-height:1.95;margin:0 0 14px}'
    + '.fr-dots{display:flex;gap:6px;justify-content:center;margin:0 0 14px}'
    + '.fr-dots i{width:7px;height:7px;border-radius:50%;background:rgba(11,107,79,.25)}'
    + '.fr-dots i.on{background:#0b6b4f}'
    + '.fr-dots i.ok{background:#c9a24a}'
    + '.fr-card .fr-btns{display:flex;gap:10px}'
    + '.fr-card .fr-btns button{flex:1;padding:12px;border-radius:12px;border:0;font-family:inherit;font-weight:800;font-size:.9rem;appearance:none;-webkit-appearance:none;cursor:pointer}'
    + '.fr-yes{background:#0b6b4f!important;color:#fff!important;box-shadow:0 6px 16px rgba(11,107,79,.25)}'
    + '.fr-later{background:rgba(128,128,128,.14)!important;color:inherit!important}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function bridge() { return (typeof isNativeApp === "function" && isNativeApp()) ? window.MirfaqAndroid : null; }
  function call(fn) { var b = bridge(); if (!b || !b[fn]) return false; try { b[fn](); return true; } catch (e) { return false; } }
  function ask(fn) { var b = bridge(); if (!b || !b[fn]) return true; try { return !!b[fn](); } catch (e) { return true; } }

  var OEM = (function () { var b = bridge(); try { return b && b.oemName ? String(b.oemName()).toLowerCase() : ""; } catch (e) { return ""; } })();
  var OEM_NEEDED = /huawei|honor|xiaomi|redmi|oppo|realme|vivo|samsung|oneplus|meizu|asus|tecno|infinix|itel/.test(OEM);

  function steps() {
    return [
      { id: "notif", title: "الإشعارات", desc: "بدون إذن الإشعارات لن يظهر إشعار الأذان ولا الإشعار الدائم بالصلاة القادمة.", ok: ask("notificationsGranted"), fix: function () { return call("requestNotifications"); } },
      { id: "exact", title: "المنبهات الدقيقة", desc: "يحتاج أندرويد إلى إذن «المنبهات والتذكيرات» ليرنّ الأذان في وقته بدقة، لا متأخراً بدقائق.", ok: ask("canScheduleExact"), fix: function () { return call("openExactAlarmSettings"); } },
      { id: "battery", title: "البطارية", desc: "يوقف النظام التطبيق في الخلفية فيتأخر الأذان أو لا يرنّ. يجب استثناء التطبيق من تحسين البطارية.", ok: !ask("batteryOptimized"), fix: function () { return call("openBatterySettings"); } },
      { id: "overlay", title: "العرض فوق التطبيقات", desc: "لتظهر نافذة «هل صليت؟» فوق أي تطبيق مفتوح، لا كإشعار منسدل فقط.", ok: ask("canOverlay"), fix: function () { return call("openOverlaySettings"); }, soft: true },
      { id: "oem", title: "التشغيل التلقائي", desc: "بعض الهواتف (هواوي، هونر، شاومي، أوبو، سامسونج) توقف التطبيقات في الخلفية. اسمح لمِرفاق بالتشغيل التلقائي.", ok: (function () { try { return localStorage.getItem("mirfaq.oemDone") === "1"; } catch (e) { return true; } })(), fix: function () { var r = call("openOemAutostart"); try { localStorage.setItem("mirfaq.oemDone", "1"); } catch (e) {} return r; }, only: OEM_NEEDED }
    ].filter(function (s) { return s.only !== false; });
  }

  function missing() { return steps().filter(function (s) { return !s.ok; }); }
  function missingCritical() { return missing().filter(function (s) { return !s.soft; }); }

  /* ---------- نافذة التدفّق ---------- */
  function openFlow() {
    var list = missing();
    if (!list.length) { alert("جميع الأذونات مكتملة ✓"); return; }
    var i = 0;
    var back = document.createElement("div"); back.className = "fr-back";
    var card = document.createElement("div"); card.className = "fr-card";
    back.appendChild(card);
    function paint() {
      var s = list[i];
      if (!s) { back.remove(); return; }
      card.innerHTML = "";
      var h = document.createElement("h3"); h.textContent = "خطوة " + (i + 1) + " من " + list.length + ": " + s.title; card.appendChild(h);
      var dots = document.createElement("div"); dots.className = "fr-dots";
      list.forEach(function (x, k) { var d = document.createElement("i"); if (x.ok) d.className = "ok"; else if (k === i) d.className = "on"; dots.appendChild(d); });
      card.appendChild(dots);
      var p = document.createElement("p"); p.className = "fr-desc"; p.textContent = s.desc; card.appendChild(p);
      var btns = document.createElement("div"); btns.className = "fr-btns";
      var yes = document.createElement("button"); yes.className = "fr-yes"; yes.textContent = "السماح الآن";
      var later = document.createElement("button"); later.className = "fr-later"; later.textContent = "لاحقاً";
      yes.onclick = function () {
        s.fix();
        setTimeout(function () {
          var fresh = steps().filter(function (x) { return x.id === s.id; })[0];
          if (!fresh || fresh.ok) { i++; paint(); } else { yes.textContent = "لم يُمنح الإذن بعد — أعد المحاولة"; }
        }, 1400);
      };
      later.onclick = function () { back.remove(); };
      btns.appendChild(later); btns.appendChild(yes); card.appendChild(btns);
    }
    paint();
    document.body.appendChild(back);
  }

  /* ---------- بانر الرئيسية ---------- */
  function renderBanner() {
    var host = document.querySelector("main.dashboard-main") || document.querySelector("main");
    if (!host) return;
    var old = document.getElementById("fr-banner"); if (old) old.remove();
    if (!bridge()) return;
    // البطارية لها بانر قديم في الرئيسية، فنتجنّب تكرار الرسالة
    var miss = missing().filter(function (s) { return s.id !== "battery"; });
    if (!miss.length) return;
    var box = document.createElement("div"); box.id = "fr-banner"; box.className = "fr-banner";
    var txt = document.createElement("div");
    var b = document.createElement("b");
    b.textContent = "لن يعمل الأذان بشكل صحيح قبل السماح بـ: " + miss.map(function (s) { return s.title; }).join("، ");
    var p = document.createElement("p");
    p.textContent = "خطوتان سريعتان فقط. بدونها قد يوقف النظام التطبيق في الخلفية.";
    var btn = document.createElement("button"); btn.textContent = "إصلاح الآن"; btn.onclick = openFlow;
    txt.appendChild(b); txt.appendChild(p); txt.appendChild(btn);
    box.appendChild(txt);
    host.insertBefore(box, host.firstChild);
  }

  /* ---------- تفعيل الأذان من الرئيسية ---------- */
  function renderAdhanButton() {
    var host = document.querySelector("main.dashboard-main") || document.querySelector("main");
    if (!host || typeof loadSettings !== "function" || typeof saveSettings !== "function") return;
    var old = document.getElementById("fr-adhan"); if (old) old.remove();
    var s = loadSettings();
    if (s.adhanOnPrayer !== false) return;
    var box = document.createElement("div"); box.id = "fr-adhan"; box.className = "fr-act";
    var txt = document.createElement("div");
    var b = document.createElement("b"); b.textContent = "الأذان معطَّل حالياً";
    var p = document.createElement("p"); p.textContent = "لن يُسمع الأذان عند دخول الوقت ما دام معطَّلاً. اضغط لتفعيل الأذان الافتراضي.";
    var btn = document.createElement("button"); btn.textContent = "فعّل الأذان";
    btn.onclick = function () {
      var s2 = loadSettings();
      s2.adhanOnPrayer = true;
      saveSettings(s2);
      if (typeof pushNativeAlarms === "function") { try { pushNativeAlarms(); } catch (e) {} }
      box.remove(); renderBanner();
    };
    txt.appendChild(b); txt.appendChild(p); txt.appendChild(btn);
    box.appendChild(txt);
    host.insertBefore(box, host.firstChild);
  }

  function refresh() { try { renderBanner(); renderAdhanButton(); } catch (e) {} }

  document.addEventListener("DOMContentLoaded", function () {
    if (!bridge()) return;
    refresh();
    var first = "0";
    try { first = localStorage.getItem("mirfaq.firstRun") || "0"; } catch (e) {}
    if (first !== "1") {
      try { localStorage.setItem("mirfaq.firstRun", "1"); } catch (e) {}
      if (missing().length) setTimeout(openFlow, 900);
    }
    // بعد الرجوع من إعدادات النظام يُحدَّث البانر
    document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(refresh, 600); });
    window.mfPermChanged = refresh;
  });

  window.mfFirstRun = { open: openFlow, refresh: refresh, missing: missing, missingCritical: missingCritical };
})();
