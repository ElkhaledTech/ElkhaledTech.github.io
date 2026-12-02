/* =========================================
   السبحة الإلكترونية — أذكار جاهزة وأذكار مخصصة،
   هدف لكل ذكر، عدّاد محفوظ لكل ذكر على حدة
========================================= */

const TASBIH_KEY = "mirfaq.tasbih";

function loadTasbih() {
    try {
        return Object.assign({ total: 0, current: 0, dhikrKey: "p0", target: 33, rounds: 0, custom: [], counts: {} },
            JSON.parse(localStorage.getItem(TASBIH_KEY) || "{}"));
    } catch (e) {
        return { total: 0, current: 0, dhikrKey: "p0", target: 33, rounds: 0, custom: [], counts: {} };
    }
}

function saveTasbih(t) {
    localStorage.setItem(TASBIH_KEY, JSON.stringify(t));
}

document.addEventListener("DOMContentLoaded", () => {
    const circle = document.getElementById("tasbih-circle");
    if (!circle) return;

    const dhikrEl = document.getElementById("tasbih-dhikr");
    const countEl = document.getElementById("tasbih-count");
    const totalEl = document.getElementById("tasbih-total");
    const roundsEl = document.getElementById("tasbih-rounds");
    const targetSelect = document.getElementById("tasbih-target");
    const dhikrSelect = document.getElementById("tasbih-dhikr-select");
    const resetBtn = document.getElementById("tasbih-reset");
    const fill = document.getElementById("tasbih-progress");
    const delBtn = document.getElementById("tasbih-del-dhikr");

    let state = loadTasbih();
    // ترحيل من النسخة القديمة (dhikrIndex رقم)
    if (typeof state.dhikrIndex === "number" && !state.dhikrKey) { state.dhikrKey = "p" + state.dhikrIndex; delete state.dhikrIndex; }
    state.custom = Array.isArray(state.custom) ? state.custom : [];
    state.counts = state.counts && typeof state.counts === "object" ? state.counts : {};

    const isCustom = (k) => k && k[0] === "c";
    const customOf = (k) => state.custom.find((c) => c.id === k);
    const dhikrText = (k) => isCustom(k) ? ((customOf(k) || {}).text || ADHKAR[0]) : (ADHKAR[Number(k.slice(1))] || ADHKAR[0]);
    const effTarget = () => {
        if (state.mode === "seq") return SEQ[state.seqStep || 0][1];
        if (isCustom(state.dhikrKey)) { const c = customOf(state.dhikrKey); return (c && c.target) || 33; }
        return state.target;
    };

    // تعبئة قائمة الأذكار: الجاهزة ثم المخصصة
    function fillDhikrSelect() {
        dhikrSelect.innerHTML = "";
        const g1 = document.createElement("optgroup"); g1.label = "الأذكار";
        ADHKAR.forEach((d, i) => { const o = document.createElement("option"); o.value = "p" + i; o.textContent = d; g1.appendChild(o); });
        dhikrSelect.appendChild(g1);
        if (state.custom.length) {
            const g2 = document.createElement("optgroup"); g2.label = "أذكاري";
            state.custom.forEach((c) => { const o = document.createElement("option"); o.value = c.id; o.textContent = c.text; g2.appendChild(o); });
            dhikrSelect.appendChild(g2);
        }
        if (![...dhikrSelect.options].some((o) => o.value === state.dhikrKey)) state.dhikrKey = "p0";
        dhikrSelect.value = state.dhikrKey;
    }

    function syncTargetUI() {
        const t = effTarget();
        targetSelect.value = ["33", "99", "100"].includes(String(t)) ? String(t) : "33";
        const cu = document.getElementById("tasbih-custom"); if (cu && document.activeElement !== cu) cu.value = t;
    }

    function render() {
        dhikrEl.textContent = dhikrText(state.dhikrKey);
        countEl.textContent = state.current;
        totalEl.textContent = state.total;
        roundsEl.textContent = state.rounds;
        const eff = effTarget();
        fill.style.width = Math.min(100, (state.current / eff) * 100) + "%";
        const tg = document.getElementById("tasbih-goal");
        if (tg) tg.textContent = state.mode === "seq" ? (state.current + " / " + eff + "  (المرحلة " + ((state.seqStep || 0) + 1) + " من 3)") : (state.current + " / " + eff);
        if (delBtn) delBtn.style.display = isCustom(state.dhikrKey) && state.mode !== "seq" ? "" : "none";
    }

    // حفظ عدّاد الذكر الحالي واستدعاء عدّاد الذكر الجديد
    function switchDhikr(newKey) {
        state.counts[state.dhikrKey] = state.current;
        state.dhikrKey = newKey;
        state.current = state.counts[newKey] || 0;
    }

    // وضع التسلسل: تسبيح ما بعد الصلاة 33 + 33 + 34 مع انتقال تلقائي
    const SEQ = [[0, 33], [1, 33], [2, 34]];
    const eff = effTarget;
    const buzz = (p) => { if (state.haptic === false) return; try { if (window.MirfaqAndroid && MirfaqAndroid.vibrate) MirfaqAndroid.vibrate(Array.isArray(p) ? 120 : p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
    function tap(delta) {
        if (delta < 0) {
            if (state.current > 0) { state.current--; state.total = Math.max(0, state.total - 1); const dk = todayKey(); if (state.byDay && state.byDay[dk]) state.byDay[dk]--; saveTasbih(state); render(); }
            return;
        }
        circle.classList.remove("tapped"); void circle.offsetWidth; circle.classList.add("tapped");
        state.current++;
        state.total++;
        state.byDay = state.byDay || {}; const dk = todayKey(); state.byDay[dk] = (state.byDay[dk] || 0) + 1;
        Object.keys(state.byDay).sort().slice(0, -60).forEach((k) => delete state.byDay[k]);
        buzz(20);
        if (state.current >= eff()) {
            circle.classList.add("completed");
            setTimeout(() => circle.classList.remove("completed"), 2000);
            state.current = 0;
            if (state.mode === "seq") {
                if ((state.seqStep || 0) >= SEQ.length - 1) { state.seqStep = 0; state.rounds++; }
                else state.seqStep = (state.seqStep || 0) + 1;
                state.dhikrKey = "p" + SEQ[state.seqStep][0];
                dhikrSelect.value = state.dhikrKey;
            } else state.rounds++;
            buzz([60, 60, 60]);
        }
        saveTasbih(state);
        render();
    }
    circle.addEventListener("click", () => tap(1));
    const undo = document.getElementById("tasbih-undo");
    if (undo) undo.addEventListener("click", () => tap(-1));
    // أزرار الصوت (أندرويد)
    window.__mfVol = () => tap(1);
    const volOn = () => { try { if (window.MirfaqAndroid && MirfaqAndroid.captureVolume) MirfaqAndroid.captureVolume(loadSettings().volumeTasbih !== false); } catch (e) {} };
    volOn();
    window.addEventListener("pagehide", () => { try { if (window.MirfaqAndroid && MirfaqAndroid.captureVolume) MirfaqAndroid.captureVolume(false); } catch (e) {} });
    const modeSel = document.getElementById("tasbih-mode");
    if (modeSel) {
        modeSel.value = state.mode || "single";
        modeSel.addEventListener("change", () => {
            state.counts[state.dhikrKey] = state.current;
            state.mode = modeSel.value; state.current = 0; state.seqStep = 0;
            if (state.mode === "seq") { state.dhikrKey = "p0"; dhikrSelect.value = "p0"; }
            saveTasbih(state); render();
        });
    }
    const hap = document.getElementById("tasbih-haptic");
    if (hap) { hap.checked = state.haptic !== false; hap.addEventListener("change", () => { state.haptic = hap.checked; saveTasbih(state); }); }

    function applyTarget(v) {
        v = Math.round(Number(v));
        if (!(v >= 1 && v <= 100000)) return;
        if (isCustom(state.dhikrKey)) { const c = customOf(state.dhikrKey); if (c) c.target = v; }
        else state.target = v;
        state.current = 0;
        state.counts[state.dhikrKey] = 0;
        saveTasbih(state); syncTargetUI(); render();
    }
    const custom = document.getElementById("tasbih-custom");
    if (custom) custom.addEventListener("change", () => applyTarget(custom.value));

    dhikrSelect.addEventListener("change", () => {
        if (state.mode === "seq") { state.mode = "single"; const m = document.getElementById("tasbih-mode"); if (m) m.value = "single"; }
        switchDhikr(dhikrSelect.value);
        saveTasbih(state); syncTargetUI(); render();
    });

    targetSelect.addEventListener("change", () => applyTarget(targetSelect.value));

    // إضافة ذكر مخصص
    const addBtn = document.getElementById("tasbih-add");
    if (addBtn) addBtn.addEventListener("click", () => {
        const tx = document.getElementById("tasbih-new-text");
        const tt = document.getElementById("tasbih-new-target");
        const text = (tx.value || "").trim();
        if (!text) { tx.focus(); return; }
        let target = Math.round(Number(tt.value)) || 33;
        if (target < 1 || target > 100000) target = 33;
        const id = "c" + Date.now();
        state.custom.push({ id: id, text: text.slice(0, 120), target: target });
        state.counts[state.dhikrKey] = state.current;
        state.dhikrKey = id; state.current = 0;
        if (state.mode === "seq") { state.mode = "single"; const m = document.getElementById("tasbih-mode"); if (m) m.value = "single"; }
        tx.value = ""; tt.value = "";
        const box = document.getElementById("tasbih-add-box"); if (box) box.open = false;
        fillDhikrSelect(); saveTasbih(state); syncTargetUI(); render();
    });

    // حذف ذكر مخصص
    if (delBtn) delBtn.addEventListener("click", () => {
        if (!isCustom(state.dhikrKey)) return;
        state.custom = state.custom.filter((c) => c.id !== state.dhikrKey);
        delete state.counts[state.dhikrKey];
        state.dhikrKey = "p0"; state.current = state.counts.p0 || 0;
        fillDhikrSelect(); saveTasbih(state); syncTargetUI(); render();
    });

    resetBtn.addEventListener("click", () => {
        state.current = 0;
        state.rounds = 0;
        state.seqStep = 0;
        state.counts[state.dhikrKey] = 0;
        saveTasbih(state);
        render();
    });

    fillDhikrSelect();
    syncTargetUI();
    render();
});
