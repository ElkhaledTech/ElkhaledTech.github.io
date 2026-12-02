/* صفحة الإعدادات: مظهر الصفوف والمفاتيح والمجزّأات، ورقة اختيار المدينة، بطاقة الحالة، شريط الحفظ.
   لا يغيّر أي معرّف عنصر، فكل منطق الحفظ القديم يعمل كما هو. */
document.addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("settings-main");
  if (!main || !document.getElementById("set-city")) return;
  const $ = (id) => document.getElementById(id);
  const norm = (t) => String(t || "").replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();

  /* ١) مجزّأات (segmented) للقوائم القصيرة: نفس select يبقى ويُخفى، والأزرار تكتب فيه */
  function segmented(sel) {
    if (!sel || sel.dataset.segBuilt) return;
    sel.dataset.segBuilt = "1";
    const opts = Array.from(sel.options);
    if (opts.length < 2 || opts.length > 4) return;
    if (sel.__mfBtn) { sel.__mfBtn.remove(); sel.__mfBtn = null; }
    sel.style.display = "none";
    const seg = document.createElement("div");
    seg.className = "seg"; seg.setAttribute("role", "group");
    const paint = () => { Array.from(seg.children).forEach((b) => b.classList.toggle("on", b.dataset.v === sel.value)); };
    opts.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.v = o.value; b.textContent = o.textContent;
      b.addEventListener("click", () => {
        sel.value = o.value;
        sel.dispatchEvent(new Event("input", { bubbles: true }));
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        paint();
      });
      seg.appendChild(b);
    });
    sel.insertAdjacentElement("afterend", seg);
    paint();
    new MutationObserver(paint).observe(sel, { childList: true, attributes: true });
    setInterval(paint, 1500); // مزامنة احتياطية إن غيّر سكربت آخر القيمة
  }

  /* ٢) ورقة اختيار المدينة: صف واحد نظيف يفتح ورقة بحث */
  const cityBtn = $("set-city-open"), cityName = $("set-city-name"), citySel = $("set-city");
  const paintCity = () => {
    const s = loadSettings();
    let nm = "...";
    if (s.locSrc === "gps" && s.customName) nm = s.customName;
    else if (s.locSrc === "manual") nm = "إحداثيات يدوية";
    else if (CITIES[s.cityIndex]) nm = CITIES[s.cityIndex].name;
    cityName.textContent = nm;
  };
  paintCity(); setInterval(paintCity, 3000);
  let citySheet = null;
  function openCitySheet() {
    if (citySheet) { citySheet.classList.add("open"); return; }
    const back = document.createElement("div"); back.className = "mfui-back city-sheet";
    back.innerHTML =
      '<div class="mfui-sheet" role="dialog" aria-label="اختيار المدينة">' +
      '<div class="mfui-grip"></div><div class="mfui-title">اختر مدينتك</div>' +
      '<div style="padding:0 14px 8px"><input id="city-q" type="search" placeholder="ابحث عن مدينة، مثال: الأقصر أو دبي" autocomplete="off" class="mfui-inp" style="margin-bottom:0"></div>' +
      '<div class="mfui-list" id="city-list"></div></div>';
    document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add("open"));
    citySheet = back;
    const list = back.querySelector("#city-list"), q = back.querySelector("#city-q");
    const pick = (i) => {
      try { mfPickCity(i); } catch (e) { const s = loadSettings(); s.cityIndex = i; s.locSrc = "city"; saveSettings(s); }
      citySel.value = String(i);
      citySel.dispatchEvent(new Event("input", { bubbles: true }));
      citySel.dispatchEvent(new Event("change", { bubbles: true }));
      paintCity(); closeCity();
      if (window.mfUI && mfUI.toast) mfUI.toast("تم اختيار " + CITIES[i].name);
    };
    const closeCity = () => { back.classList.remove("open"); };
    back.addEventListener("click", (e) => { if (e.target === back) closeCity(); });
    const render = (f) => {
      list.innerHTML = "";
      let lastGh = null;
      CITIES.forEach((c, i) => {
        if (f && !norm(c.name).includes(f) && !norm(CITY_GOV[i] || "").includes(f)) return;
        const g = CITY_GOV[i] || "خارج مصر";
        if (g !== lastGh && !f) { const gh = document.createElement("div"); gh.className = "mfui-gh"; gh.textContent = g === "خارج مصر" ? g : "محافظة " + g; list.appendChild(gh); lastGh = g; }
        const r = document.createElement("button"); r.type = "button"; r.className = "mfui-opt";
        r.innerHTML = "<span></span><i class='ck'></i>";
        r.firstChild.textContent = c.name + (f && CITY_GOV[i] ? " — " + CITY_GOV[i] : "");
        if (String(i) === citySel.value) r.classList.add("sel");
        r.addEventListener("click", () => pick(i));
        list.appendChild(r);
      });
      if (!list.children.length) list.innerHTML = "<div class='cal-note' style='padding:14px'>لا توجد مدينة بهذا الاسم في القائمة.</div>";
    };
    render("");
    q.addEventListener("input", () => render(norm(q.value.trim())));
    setTimeout(() => q.focus(), 250);
  }
  if (cityBtn) cityBtn.addEventListener("click", openCitySheet);
  citySel.addEventListener("change", () => { $("set-lat").value = ""; $("set-lon").value = ""; });

  /* ٣) زر تحديد الموقع */
  const gpsBtn = $("loc-gps"), stEl = $("loc-status");
  const ERR = {
    denied: "لم يُسمح بالوصول للموقع. اسمح به من إعدادات الهاتف، أو اختر مدينتك.",
    off: "خدمة الموقع مغلقة في هاتفك. شغّلها ثم أعد المحاولة.",
    timeout: "لم تصل إشارة موقع. جرّب في مكان مفتوح، أو اختر مدينتك.",
    unsupported: "هذا المتصفح لا يدعم تحديد الموقع. اختر مدينتك."
  };
  let busy = false;
  if (gpsBtn) gpsBtn.addEventListener("click", () => {
    if (busy) return; busy = true; gpsBtn.disabled = true;
    stEl.textContent = "جارٍ تحديد الموقع… قد يستغرق حتى نصف دقيقة.";
    mfLocate({
      onFix: (fix) => { try { mfSaveFix(fix); } catch (e) {} paintCity(); },
      onDone: () => { busy = false; gpsBtn.disabled = false; stEl.textContent = "تم تحديد الموقع وإعادة حساب المواقيت."; paintCity(); },
      onError: (c) => { busy = false; gpsBtn.disabled = false; stEl.textContent = ERR[c] || ERR.timeout; }
    });
  });

  /* ٤) بطاقة حالة الأذان (أعلى بطاقة الأذان) مع زر إصلاح مدمج */
  const statusEl = $("sm-status"), fixWrap = $("sm-fix-wrap");
  const native = !!(window.MirfaqAndroid && window.MirfaqAndroid.isNative && window.MirfaqAndroid.isNative());
  const M = window.MirfaqAndroid;
  const setStatus = (ok, msg, fix) => {
    statusEl.className = "sm-status " + (ok ? "ok" : "bad");
    statusEl.textContent = msg;
    fixWrap.innerHTML = "";
    if (fix) { const b = document.createElement("button"); b.type = "button"; b.className = "btn sm-fix"; b.textContent = fix[0]; b.onclick = () => { try { fix[1](); } catch (e) {} setTimeout(refresh, 1500); }; fixWrap.appendChild(b); }
  };
  function refresh() {
    if (!native) { setStatus(true, "يعمل الأذان أثناء فتح التطبيق فقط. لتشغيله في الخلفية، ثبّت تطبيق مِرفاق للأندرويد."); return; }
    let d = {}; try { d = JSON.parse(M.adhanDiag() || "{}"); } catch (e) {}
    let bat = false; try { bat = !!M.batteryOptimized(); } catch (e) {}
    let exact = true; try { exact = M.canScheduleExact(); } catch (e) {}
    if (d.enabled === false || loadSettings().adhanOnPrayer === false) return setStatus(false, "الأذان متوقف", ["تشغيل الأذان", () => { const o = $("set-adhan-on"); if (o && !o.checked) { o.checked = true; o.dispatchEvent(new Event("change", { bubbles: true })); const sb = $("set-save-btn"); if (sb) sb.click(); } }]);
    if (d.notifOk === false) return setStatus(false, "إشعارات التطبيق محظورة، فلن يظهر الأذان", ["فتح إعدادات الإشعارات", () => M.requestNotifications()]);
    if (!exact) return setStatus(false, "الهاتف يمنع المنبهات الدقيقة", ["السماح بالمنبهات الدقيقة", () => M.openExactAlarmSettings()]);
    if (bat) return setStatus(false, "تحسين البطارية يوقف التطبيق في الخلفية", ["استثناء التطبيق من تحسين البطارية", () => M.openBatterySettings()]);
    if (d.alarmVolMax > 0 && d.alarmVol === 0) return setStatus(false, "مستوى صوت المنبهات في الهاتف صفر");
    if (d.future === 0) return setStatus(false, "لا يوجد أذان مجدول", ["جدولة الأذان الآن", () => { if (typeof pushNativeAlarms === "function") pushNativeAlarms(true); }]);
    setStatus(true, "الأذان يعمل" + (d.nextName ? " · القادم: " + d.nextName : ""));
    const oem = document.createElement("button"); oem.type = "button"; oem.className = "btn sm-fix neutral"; oem.textContent = "لم يرن الأذان من قبل؟ فعّل التشغيل التلقائي";
    oem.onclick = () => { try { M.openOemAutostart(); } catch (e) {} }; fixWrap.appendChild(oem);
  }
  if (statusEl) { refresh(); setInterval(refresh, 5000); document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); }); window.mfPermChanged2 = refresh; }
  // بطاقة التشخيص التفصيلية تظهر داخل التطبيق فقط
  const nat = $("native-alarms-card"); if (nat && native) nat.style.display = "";

  /* ٥) أساسيات: دعاء بعد الأذان، صوت الدعاء، مستوى الصوت */
  try {
    const dc = $("sm-dua-cb"); dc.checked = loadSettings().duaAfter !== false;
    dc.addEventListener("change", () => { const x = loadSettings(); x.duaAfter = dc.checked; saveSettings(x); });
  } catch (e) {}
  try {
    const da = $("set-dua-audio"); da.value = loadSettings().duaAudio || "short";
    da.addEventListener("change", () => { const x = loadSettings(); x.duaAudio = da.value; saveSettings(x); });
  } catch (e) {}
  try {
    const vr = $("sm-vol-r"), vl = $("sm-vl");
    const v0 = ((loadSettings().x || {}).vol || {});
    const arr = ["fajr", "dhuhr", "asr", "maghrib", "isha"].map((k) => +v0[k]).filter((n) => n > 0);
    vr.value = arr.length ? arr[0] : 100; vl.textContent = vr.value + "%";
    vr.addEventListener("input", () => { vl.textContent = vr.value + "%"; });
    vr.addEventListener("change", () => {
      const s = loadSettings(); s.x = s.x || {}; s.x.vol = s.x.vol || {};
      ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((k) => { s.x.vol[k] = +vr.value; });
      saveSettings(s);
      if (typeof pushNativeAlarms === "function") setTimeout(pushNativeAlarms, 200);
    });
  } catch (e) {}

  /* ٦) نقل كتلة النسخ الاحتياطي من بطاقة التنبيهات الإضافية إلى بطاقة البيانات */
  try {
    const ex = $("extra-card"), slot = $("backup-slot");
    if (ex && slot) {
      const hs = Array.from(ex.querySelectorAll("h3"));
      const h = hs.find((x) => x.textContent.includes("نسخ احتياطي"));
      if (h) {
        const frag = [];
        let n = h;
        while (n) { frag.push(n); n = n.nextElementSibling; }
        frag.forEach((el) => slot.appendChild(el));
        const ver = slot.querySelector("p:last-child");
      }
    }
  } catch (e) {}

  /* ٧) شريط الحفظ الثابت */
  const sv = document.createElement("div"); sv.className = "set-save";
  sv.innerHTML = "<span id='set-save-msg' aria-live='polite'></span><button class='btn' id='set-save-btn' type='button' disabled>حفظ التغييرات</button>";
  document.body.appendChild(sv); document.body.classList.add("has-savebar");
  const smsg = $("set-save-msg"), sbtn = $("set-save-btn"), orig = $("settings-saved");
  let dirty = false, tmr = null, hideT = null, saving = false;
  const idle = () => { sv.className = "set-save" + (dirty ? " dirty" : ""); smsg.textContent = dirty ? "لديك تغييرات غير محفوظة" : "جميع التغييرات محفوظة"; sbtn.disabled = !dirty || saving; sbtn.textContent = "حفظ التغييرات"; };
  const showMsg = (t, warn) => { sv.className = "set-save " + (warn ? "warn" : "done"); smsg.textContent = t; sbtn.disabled = true; sbtn.textContent = warn ? "حفظ التغييرات" : "تم الحفظ ✓"; clearTimeout(hideT); hideT = setTimeout(idle, 3500); };
  if (orig) { new MutationObserver(() => { const t = (orig.textContent || "").trim(); if (t) { saving = false; showMsg(t, /تعذر|لكن/.test(t)); } }).observe(orig, { childList: true, characterData: true, subtree: true }); }
  const doSave = () => { clearTimeout(tmr); dirty = false; saving = true; window.__mfSaveErr = null; sv.className = "set-save work"; smsg.textContent = "جارٍ الحفظ…"; sbtn.disabled = true; try { $("save-settings").click(); } catch (e) { saving = false; showMsg("تعذّر الحفظ", true); } };
  const queue = () => { dirty = true; idle(); clearTimeout(tmr); tmr = setTimeout(doSave, 8000); };
  sbtn.onclick = doSave;
  main.addEventListener("change", (e) => { if (e.target && e.target.closest && !e.target.closest(".sm-search") && e.target.id !== "set-lang") queue(); });
  const flush = () => { if (dirty) doSave(); };
  addEventListener("pagehide", flush); document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
  idle();

  /* ٨) الوضع المبسّط: أساسيات + المظهر ظاهران، والباقي داخل «متقدم» */
  if (loadSettings().simpleMode) {
    const keep = new Set(["sm-card", "setc-look", "set-search-box"]);
    const det = document.createElement("details"); det.id = "sm-adv"; det.className = "sm-adv";
    det.innerHTML = "<summary>كل الإعدادات الأخرى (متقدم)</summary>";
    const rest = Array.from(main.querySelectorAll(":scope > .set-card")).filter((c) => !keep.has(c.id));
    rest.forEach((c) => det.appendChild(c));
    main.appendChild(det);
  }

  if (window.mfApply) mfApply(main);
  if (window.mfUIScan) window.mfUIScan();
  // المجزّأات بعد تحويل القوائم حتى لا تُعاد تغطيتها بأزرار القوائم
  document.querySelectorAll("select[data-seg]").forEach(segmented);
  main.querySelectorAll("[data-icon]").forEach((el) => { if (!el.firstChild) el.innerHTML = mirfaqIcon(el.dataset.icon, el.dataset.iconSize ? Number(el.dataset.iconSize) : 20); });
});
/* ارتفاع الهيدر الثابت */
(function () {
  const upd = () => { const n = document.querySelector(".navbar"); if (!n) return; const cs = getComputedStyle(n); const h = n.offsetHeight + (parseFloat(cs.marginTop) || 0) + 8; document.documentElement.style.setProperty("--mf-nav-h", h + "px"); };
  window.addEventListener("load", upd); window.addEventListener("resize", upd); setTimeout(upd, 300); setTimeout(upd, 1200);
})();
