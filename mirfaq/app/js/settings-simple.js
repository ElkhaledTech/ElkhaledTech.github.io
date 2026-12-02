/* إعدادات مبسّطة: شاشة واحدة بالأساسيات + شريط حالة، وكل الباقي داخل "متقدم" (لا يغيّر أي معرّف) */
document.addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("settings-main");
  if (!main || !document.getElementById("set-city")) return;
  const $ = (id) => document.getElementById(id);
  const native = !!(window.MirfaqAndroid && window.MirfaqAndroid.isNative && window.MirfaqAndroid.isNative());
  const lab = (el) => (el && el.closest("label")) || el;

  const cards = Array.from(main.querySelectorAll(":scope > .card"));
  const nav = main.querySelector(".set-tabs"), sub = main.querySelector(".set-sub");

  // البطاقة البسيطة
  const simple = document.createElement("div"); simple.className = "card sm-card"; simple.id = "sm-card";
  simple.innerHTML =
    "<div id='sm-status' class='sm-status'></div>" +
    "<div id='sm-fix-wrap'></div>" +
    "<h2>أساسيات</h2>" +
    "<div class='sm-row'><span class='sm-l'>المدينة</span><span id='sm-city'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>الأذان عند دخول الوقت</span><span id='sm-on'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>دعاء بعد الأذان (على شاشة الأذان والرئيسية)</span><span id='sm-dua'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>صوت الدعاء بعد الأذان</span><span id='sm-dua-audio'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>صوت الأذان</span><span id='sm-sound'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>مستوى الصوت</span><span id='sm-vol'></span></div>" +
    "<div class='sm-row'><span class='sm-l'>الوضع المبسّط (عرض أوضح وأكبر)</span><span id='sm-simple'></span></div>" +
    "<div class='sm-btns' id='sm-btns'></div>";
  const wrap = document.createElement("div"); wrap.id = "sm-wrap"; wrap.appendChild(simple);
  main.insertBefore(wrap, main.firstChild);

  const city = $("set-city"); if (city) { $("sm-city").appendChild(city); const pick = document.querySelector(".loc-pick"); if (pick) { city.style.display = "none"; $("sm-city").appendChild(pick); const lb = document.querySelector("label[for='loc-gov']"); if (lb) lb.style.display = "none"; } else city.style.display = ""; }
  const on = $("set-adhan-on"); if (on) { const l = lab(on); $("sm-on").appendChild(on); if (l && l !== on) l.remove(); on.classList.add("sm-switch"); }
  { const cb = document.createElement("input"); cb.type = "checkbox"; cb.className = "sm-switch"; cb.checked = loadSettings().duaAfter !== false; cb.setAttribute("aria-label", "دعاء بعد الأذان");
    cb.onchange = () => { try { const x = loadSettings(); x.duaAfter = cb.checked; saveSettings(x); } catch (e) {} }; $("sm-dua").appendChild(cb); }
  { const da = document.createElement("select"); da.id = "set-dua-audio";
    da.innerHTML = "<option value='none'>نص فقط</option><option value='short'>قصير، بصوت الشيخ الشعراوي</option><option value='long'>طويل، بصوت الشيخ الشعراوي</option>";
    da.value = loadSettings().duaAudio || "short";
    da.addEventListener("change", () => { try { const x = loadSettings(); x.duaAudio = da.value; saveSettings(x); } catch (e) {} });
    $("sm-dua-audio").appendChild(da); }
  { const sc = document.createElement("input"); sc.type = "checkbox"; sc.className = "sm-switch"; sc.checked = !!loadSettings().simpleMode; sc.setAttribute("aria-label", "الوضع المبسّط");
    sc.onchange = () => { const x = loadSettings(); x.simpleMode = sc.checked; saveSettings(x); location.reload(); };
    const host = $("sm-simple"); if (host) host.appendChild(sc); }
  const snd = $("set-adhan-sound"); if (snd) { snd.style.display = ""; $("sm-sound").appendChild(snd); }
  const t1 = $("test-adhan"), t2 = $("stop-adhan-test");
  if (t1) { t1.textContent = "استمع إلى الأذان"; $("sm-btns").appendChild(t1); }
  if (t2) { t2.textContent = "إيقاف"; $("sm-btns").appendChild(t2); }
  const gps = $("loc-gps"); if (gps) { gps.textContent = "حدد موقعي تلقائياً"; $("sm-btns").appendChild(gps); }

  // مستوى الصوت: شريط واحد لكل الصلوات الخمس
  const vr = document.createElement("input"); vr.type = "range"; vr.min = 10; vr.max = 100; vr.step = 10; vr.id = "sm-vol-r";
  const get = () => { try { const v = ((loadSettings().x || {}).vol || {}); const a = ["fajr","dhuhr","asr","maghrib","isha"].map((k) => +v[k]).filter((n) => n > 0); return a.length ? a[0] : 100; } catch (e) { return 100; } };
  vr.value = get();
  const vl = document.createElement("span"); vl.className = "sm-vl"; vl.textContent = vr.value + "%";
  vr.oninput = () => { vl.textContent = vr.value + "%"; };
  vr.onchange = () => {
    try {
      const s = loadSettings(); s.x = s.x || {}; s.x.vol = s.x.vol || {};
      ["fajr","dhuhr","asr","maghrib","isha"].forEach((k) => { s.x.vol[k] = +vr.value; });
      saveSettings(s);
      if (typeof pushNativeAlarms === "function") setTimeout(pushNativeAlarms, 200);
    } catch (e) {}
  };
  $("sm-vol").appendChild(vr); $("sm-vol").appendChild(vl);

  // "متقدم": كل البطاقات القديمة بعد زر فتح/غلق
  const det = document.createElement("details"); det.id = "sm-adv"; det.className = "sm-adv";
  det.innerHTML = "<summary>كل الإعدادات الأخرى (متقدم)</summary><div class='sm-adv-body'></div>";
  const body = det.querySelector(".sm-adv-body");
  if (nav) body.appendChild(nav); if (sub) body.appendChild(sub);
  cards.forEach((c) => { body.appendChild(c); });
  main.insertBefore(det, wrap.nextSibling);
  // بطاقة الخلفيات تبقى في العرض المبسّط دائماً (ليست داخل متقدم)
  { const wpc = $("wallpaper-card"); if (wpc) wrap.appendChild(wpc); }

  // شريط الحالة + زر إصلاح واحد
  const stEl = $("sm-status"), fixWrap = $("sm-fix-wrap");
  const M = window.MirfaqAndroid;
  const setStatus = (ok, msg, fix) => {
    stEl.className = "sm-status " + (ok ? "ok" : "bad");
    stEl.textContent = msg;
    fixWrap.innerHTML = "";
    if (fix) { const b = document.createElement("button"); b.type = "button"; b.className = "btn sm-fix"; b.textContent = fix[0]; b.onclick = () => { try { fix[1](); } catch (e) {} setTimeout(refresh, 1500); }; fixWrap.appendChild(b); }
  };
  function refresh() {
    if (!native) { setStatus(true, "يعمل الأذان أثناء فتح التطبيق فقط. لتشغيله في الخلفية، ثبّت تطبيق مِرفاق للأندرويد."); return; }
    let d = {}; try { d = JSON.parse(M.adhanDiag() || "{}"); } catch (e) {}
    let bat = false; try { bat = !!M.batteryOptimized(); } catch (e) {}
    let exact = true; try { exact = M.canScheduleExact(); } catch (e) {}
    if (d.enabled === false || (loadSettings().adhanOnPrayer === false)) return setStatus(false, "الأذان متوقف", ["تشغيل الأذان", () => { const o = $("set-adhan-on"); if (o && !o.checked) { o.checked = true; o.dispatchEvent(new Event("change", { bubbles: true })); const sb = $("set-save-btn"); if (sb) sb.click(); } }]);
    if (d.notifOk === false) return setStatus(false, "إشعارات التطبيق محظورة، فلن يظهر الأذان", ["فتح إعدادات الإشعارات", () => M.requestNotifications()]);
    if (!exact) return setStatus(false, "الهاتف يمنع المنبهات الدقيقة", ["السماح بالمنبهات الدقيقة", () => M.openExactAlarmSettings()]);
    if (bat) return setStatus(false, "تحسين البطارية يوقف التطبيق في الخلفية", ["استثناء التطبيق من تحسين البطارية", () => M.openBatterySettings()]);
    if (d.alarmVolMax > 0 && d.alarmVol === 0) return setStatus(false, "مستوى صوت المنبهات في الهاتف صفر");
    if (d.future === 0) return setStatus(false, "لا يوجد أذان مجدول", ["جدولة الأذان الآن", () => { if (typeof pushNativeAlarms === "function") pushNativeAlarms(true); }]);
    setStatus(true, "الأذان يعمل" + (d.nextName ? " · القادم: " + d.nextName : ""));
    const oem = document.createElement("button"); oem.type = "button"; oem.className = "btn sm-fix neutral"; oem.textContent = "لم يرن الأذان من قبل؟ فعّل التشغيل التلقائي";
    oem.onclick = () => { try { M.openOemAutostart(); } catch (e) {} }; fixWrap.appendChild(oem);
  }
  refresh(); setInterval(refresh, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.mfPermChanged2 = refresh;
});

/* ارتفاع الهيدر الثابت يحدد مكان التبويبات (فلا يتراكبان) */
(function () {
  const upd = () => { const n = document.querySelector(".navbar"); if (!n) return; const cs = getComputedStyle(n); const h = n.offsetHeight + (parseFloat(cs.marginTop) || 0) + 8; document.documentElement.style.setProperty("--mf-nav-h", h + "px"); };
  window.addEventListener("load", upd); window.addEventListener("resize", upd); setTimeout(upd, 300); setTimeout(upd, 1200);
})();
