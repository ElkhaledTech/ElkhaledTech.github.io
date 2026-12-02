/* صوت التنبيه قبل الصلاة: نغمة هادئة / تكبير / صوت الهاتف / بدون صوت (اهتزاز فقط) + تجربة. يُحفظ فوراً. */
document.addEventListener("DOMContentLoaded", () => {
  const pre = document.getElementById("set-pre-reminder"); if (!pre || document.getElementById("set-pre-sound")) return;
  const O = [["soft", "نغمة هادئة قصيرة"], ["takbeer", "تكبير قصير"], ["nasheed", "إلا صلاتي"], ["default", "صوت إشعارات الهاتف"], ["silent", "بدون صوت (اهتزاز فقط)"]];
  const w = document.createElement("div"); w.className = "pre-snd";
  w.innerHTML = "<label for='set-pre-sound'>صوت التنبيه قبل الصلاة:</label><select id='set-pre-sound'>" + O.map((o) => "<option value='" + o[0] + "'>" + o[1] + "</option>").join("") + "</select>" +
    "<button type='button' class='btn secondary' id='pre-snd-test'>تجربة الصوت</button><p class='cal-note'>يُضبط توقيت التنبيه من إعداد كل صلاة (أو «بدون» لإيقافه)، ويتبع الصوت مستوى صوت إشعارات الهاتف.</p>";
  const place = () => { let a = pre; if (a.nextElementSibling && a.nextElementSibling.classList.contains("mfui-btn")) a = a.nextElementSibling; a.after(w); }; place(); setTimeout(place, 800);
  const sel = document.getElementById("set-pre-sound"); sel.value = (loadSettings().preSound) || "soft";
  sel.addEventListener("change", () => { const s = loadSettings(); s.preSound = sel.value; saveSettings(s); });
  let a = null;
  document.getElementById("pre-snd-test").onclick = () => { try { if (a) a.pause(); } catch (e) {} const f = { soft: "audio/tone_soft.ogg", takbeer: "audio/adhan_takbeer.ogg", nasheed: "audio/pre_nasheed.ogg" }[sel.value]; if (!f) return; a = new Audio(f); a.volume = 0.7; a.play().catch(() => {}); };
});

/* أزرار القوائم المخصصة تتبع قوائمها بعد نقلها بين البطاقات (كانت تُترك في مكانها الأصلي) */
(function () {
  const fix = () => document.querySelectorAll("select").forEach((sel) => { const b = sel.__mfBtn; if (!b) return; sel.style.display = "none"; if (sel.nextElementSibling !== b && sel.parentNode) sel.after(b); });
  document.addEventListener("DOMContentLoaded", () => { [300, 900, 2000].forEach((t) => setTimeout(fix, t)); });
})();
