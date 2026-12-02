/* مِرفاق — بطاقات التهنئة: تصميمات مرسومة بالكامل على جهاز المستخدم */
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);

  /* المناسبات: العنوان، العبارة، الزخرفة */
  const OCCASIONS = [
    { id: "eid",    name: "العيد",    kicker: "تهنئة",       title: "عيد مبارك",    sub: "تقبّل الله منا ومنكم صالح الأعمال", motif: "crescent" },
    { id: "ramadan",name: "رمضان",   kicker: "تهنئة",       title: "رمضان كريم",   sub: "أعاده الله عليكم بالخير واليمن والبركات", motif: "lantern" },
    { id: "jumua",  name: "الجمعة",  kicker: "طيبة",        title: "جمعة مباركة",  sub: "تقبّل الله طاعاتكم وغفر ذنوبكم", motif: "rosette" },
    { id: "najah",  name: "النجاح",  kicker: "مبارك",       title: "مبارك النجاح", sub: "نسأل الله لكم التوفيق من نجاحٍ إلى نجاح", motif: "star" },
    { id: "general",name: "مناسبة عامة", kicker: "تهنئة",   title: "تهنئة من القلب", sub: "أسعد الله أيامكم وجعلها عامرة بالفرح", motif: "rosette" },
    { id: "zawaj",  name: "زواج",     kicker: "بارك الله لهما", title: "مبارك الزواج",  sub: "بارك الله لكما وبارك عليكما وجمع بينكما في خير", motif: "rings" },
    { id: "baby",   name: "مولود جديد", kicker: "تهنئة",     title: "مبارك المولود",  sub: "بارك الله لكم في الموهوب وشكرتم الواهب", motif: "star" },
    { id: "grad",   name: "تخرج",     kicker: "مبارك",       title: "مبارك التخرج",   sub: "تعبكم أثمر، ومن نجاحٍ إلى نجاح يا رب", motif: "star" },
    { id: "shifa",  name: "شفاء",     kicker: "دعاء",        title: "شفاك الله",      sub: "أسأل الله العظيم رب العرش العظيم أن يشفيك", motif: "heart" },
    { id: "work",   name: "عمل جديد", kicker: "مبارك",       title: "مبارك العمل الجديد", sub: "وفقك الله وبارك لك في جديدك", motif: "star" },
    { id: "safar",  name: "سفر",      kicker: "دعاء",        title: "سفرًا موفقًا",   sub: "زودك الله التقوى وغفر ذنبك ويسّر لك الخير", motif: "crescent" },
    { id: "shukr",  name: "شكر",      kicker: "شكرًا",       title: "شكرًا من القلب", sub: "جزاك الله خيرًا وبارك لك", motif: "rosette" },
  ];

  /* الأنماط: لوحة الألوان + الزخرفة */
  const THEMES = [
    { id: "emerald", name: "زمردي وذهبي", bg1: "#0b3b32", bg2: "#04120e", gold: "#d9b45c", ink: "#f6efd9", dim: "#c9b98a", frame: "double", lattice: 1 },
    { id: "ivory",   name: "عاجي بسيط",   bg1: "#fbf6e8", bg2: "#f0e5c8", gold: "#a8842c", ink: "#123f36", dim: "#7a6a3a", frame: "thin", lattice: 0 },
    { id: "navy",    name: "كحلي هندسي",  bg1: "#16233f", bg2: "#070d18", gold: "#d9b45c", ink: "#f2ecd8", dim: "#b9c2d8", frame: "band", lattice: 0 },
    { id: "arabesque", name: "أرابيسك",   bg1: "#123f36", bg2: "#071e19", gold: "#e0bc66", ink: "#f8f1dc", dim: "#cdbf97", frame: "dots", lattice: 0, vines: 1 },
    { id: "modern",  name: "تدرّج حديث",  bg1: "#0f6b57", bg2: "#c9a23f", gold: "#ffffff", ink: "#ffffff", dim: "#eaf6ef", frame: "none", lattice: 0, circles: 1 },
    { id: "calli",   name: "خط عربي",     bg1: "#1c1710", bg2: "#0c0a06", gold: "#d9b45c", ink: "#f6efd9", dim: "#bfae86", frame: "thin", lattice: 0, watermark: 1 },
  ];

  let occ = OCCASIONS[0], theme = THEMES[0], story = false, photoImg = null, fontScale = 1;

  /* ---------- أدوات رسم ---------- */
  function starPath(c, x, y, r, rot) {
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = rot + (i * Math.PI) / 8, rr = i % 2 === 0 ? r : r * 0.55;
      const px = x + rr * Math.cos(a), py = y + rr * Math.sin(a);
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath();
  }
  function lattice(c, W, H, gold) {
    c.save(); c.globalAlpha = 0.05; c.strokeStyle = gold; c.lineWidth = 1.4;
    const s = 120;
    for (let y = -s; y < H + s; y += s) for (let x = -s; x < W + s; x += s) {
      starPath(c, x + ((y / s) % 2 ? s / 2 : 0), y, 34, Math.PI / 8); c.stroke();
    }
    c.restore();
  }
  function vineCorner(c, x, y, sx, sy, gold) {
    c.save(); c.translate(x, y); c.scale(sx, sy); c.strokeStyle = gold; c.lineWidth = 3.2; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, 150); c.bezierCurveTo(6, 60, 60, 6, 150, 0); c.stroke();
    c.beginPath(); c.moveTo(24, 118); c.bezierCurveTo(52, 112, 66, 92, 60, 70); c.stroke();
    c.beginPath(); c.moveTo(118, 24); c.bezierCurveTo(112, 52, 92, 66, 70, 60); c.stroke();
    [[52, 96], [96, 52], [80, 118], [118, 80]].forEach(([lx, ly]) => {
      c.save(); c.translate(lx, ly); c.rotate(Math.atan2(ly - 60, lx - 60));
      c.beginPath(); c.ellipse(0, 0, 15, 6, 0, 0, 7); c.stroke(); c.restore();
    });
    c.restore();
  }
  function bandBorder(c, W, H, gold) {
    c.save(); c.strokeStyle = gold;
    c.lineWidth = 2.4; c.strokeRect(34, 34, W - 68, H - 68);
    c.lineWidth = 1.2; c.strokeRect(58, 58, W - 116, H - 116);
    c.globalAlpha = 0.85;
    for (let x = 46; x < W - 46; x += 46) { starPath(c, x, 46, 7, 0); c.fillStyle = gold; c.fill(); starPath(c, x, H - 46, 7, 0); c.fill(); }
    for (let y = 46; y < H - 46; y += 46) { starPath(c, 46, y, 7, 0); c.fill(); starPath(c, W - 46, y, 7, 0); c.fill(); }
    c.restore();
  }
  function dotBorder(c, W, H, gold) {
    c.save(); c.fillStyle = gold; c.strokeStyle = gold;
    c.lineWidth = 2; c.strokeRect(44, 44, W - 88, H - 88);
    for (let x = 64; x < W - 60; x += 26) { c.beginPath(); c.arc(x, 44, 2.6, 0, 7); c.fill(); c.beginPath(); c.arc(x, H - 44, 2.6, 0, 7); c.fill(); }
    for (let y = 64; y < H - 60; y += 26) { c.beginPath(); c.arc(44, y, 2.6, 0, 7); c.fill(); c.beginPath(); c.arc(W - 44, y, 2.6, 0, 7); c.fill(); }
    c.restore();
  }
  function modernCircles(c, W, H) {
    c.save(); c.globalAlpha = 0.14; c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(W * 0.86, H * 0.12, W * 0.3, 0, 7); c.fill();
    c.beginPath(); c.arc(W * 0.1, H * 0.86, W * 0.36, 0, 7); c.fill();
    c.globalAlpha = 0.1; c.beginPath(); c.arc(W * 0.75, H * 0.7, W * 0.2, 0, 7); c.fill();
    c.globalAlpha = 0.9; c.fillRect(W / 2 - 60, H - 150, 120, 6);
    c.restore();
  }
  function frame(c, W, H, gold) {
    c.save(); c.strokeStyle = gold;
    const m = 46;
    c.globalAlpha = 0.9; c.lineWidth = 3; c.strokeRect(m, m, W - 2 * m, H - 2 * m);
    c.globalAlpha = 0.45; c.lineWidth = 1.5; c.strokeRect(m + 12, m + 12, W - 2 * (m + 12), H - 2 * (m + 12));
    c.globalAlpha = 0.9;
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
      c.save(); c.translate(x, y); c.scale(sx, sy);
      c.beginPath(); c.moveTo(0, 58); c.quadraticCurveTo(0, 0, 58, 0); c.lineWidth = 4; c.stroke();
      starPath(c, 74, 74, 10, 0); c.fillStyle = gold; c.fill();
      c.restore();
    });
    c.restore();
  }
  function ornament(c, kind, x, y, gold, ink) {
    c.save(); c.translate(x, y);
    if (kind === "crescent") {
      c.fillStyle = gold; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.arc(18, -12, 46, 0, 7); c.fill("evenodd");
      starPath(c, 44, -34, 14, 0); c.fillStyle = gold; c.fill();
    } else if (kind === "lantern") {
      c.strokeStyle = gold; c.fillStyle = gold; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, -70); c.lineTo(0, -56); c.stroke();
      c.beginPath(); c.arc(0, -46, 16, Math.PI, 0); c.stroke();
      c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(-44, 20, -18, 44); c.lineTo(18, 44); c.quadraticCurveTo(44, 20, 34, -30); c.closePath();
      c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 1; c.stroke();
      c.beginPath(); c.moveTo(-22, -2); c.lineTo(22, -2); c.stroke();
      starPath(c, 0, 20, 10, 0); c.fill();
      c.fillRect(-20, 46, 40, 8);
    } else if (kind === "star") {
      starPath(c, 0, 0, 58, 0); c.fillStyle = gold; c.globalAlpha = 0.18; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = gold; c.lineWidth = 3; starPath(c, 0, 0, 58, 0); c.stroke();
      starPath(c, 0, 0, 30, Math.PI / 8); c.fillStyle = gold; c.fill();
    } else if (kind === "rings") {
      c.strokeStyle = gold; c.lineWidth = 5;
      c.beginPath(); c.arc(-22, 6, 34, 0, 7); c.stroke();
      c.beginPath(); c.arc(22, 6, 34, 0, 7); c.stroke();
      starPath(c, 0, -48, 12, 0); c.fillStyle = gold; c.fill();
    } else if (kind === "heart") {
      c.fillStyle = gold; c.beginPath();
      c.moveTo(0, 44); c.bezierCurveTo(-64, -4, -30, -52, 0, -18); c.bezierCurveTo(30, -52, 64, -4, 0, 44); c.fill();
    } else { /* rosette */
      c.strokeStyle = gold; c.lineWidth = 3; c.fillStyle = gold;
      starPath(c, 0, 0, 62, 0); c.globalAlpha = 0.9; c.stroke();
      starPath(c, 0, 0, 44, Math.PI / 8); c.globalAlpha = 0.5; c.stroke();
      starPath(c, 0, 0, 18, 0); c.globalAlpha = 1; c.fill();
    }
    c.restore();
  }
  function wrapLines(c, t, w) {
    const out = []; t.split("\n").forEach((seg) => {
      let l = ""; seg.split(/\s+/).forEach((q) => {
        const n = l ? l + " " + q : q;
        if (c.measureText(n).width > w && l) { out.push(l); l = q; } else l = n;
      }); out.push(l);
    }); return out;
  }

  /* ---------- الرسم ---------- */
  function draw(cv, opts) {
    const o = opts || {};
    const oc = o.occ || occ;
    const th = (o.photo ?? photoImg) ? THEMES[0] : (o.theme || theme);
    const W = (o.story ?? story) ? 1080 : 1080, H = (o.story ?? story) ? 1920 : 1080;
    cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    const g = c.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, th.bg1); g.addColorStop(1, th.bg2);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (photoImg && photoImg.naturalWidth) {
      const ir = photoImg.naturalWidth / photoImg.naturalHeight, cr = W / H;
      let dw, dh; if (ir > cr) { dh = H; dw = H * ir; } else { dw = W; dh = W / ir; }
      c.drawImage(photoImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      c.fillStyle = "rgba(4,18,14,0.58)"; c.fillRect(0, 0, W, H);
    }
    const v = c.createRadialGradient(W / 2, H * 0.42, H * 0.1, W / 2, H * 0.42, H * 0.75);
    v.addColorStop(0, "rgba(255,244,214,0.07)"); v.addColorStop(1, "rgba(0,0,0,0.28)");
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (th.lattice) lattice(c, W, H, th.gold);
    if (th.frame === "double") frame(c, W, H, th.gold);
    else if (th.frame === "thin") { c.save(); c.strokeStyle = th.gold; c.globalAlpha = .9; c.lineWidth = 2.4; c.strokeRect(52, 52, W - 104, H - 104); c.restore(); }
    else if (th.frame === "band") bandBorder(c, W, H, th.gold);
    else if (th.frame === "dots") dotBorder(c, W, H, th.gold);
    if (th.vines) { const m = 60; vineCorner(c, m, m, 1, 1, th.gold); vineCorner(c, W - m, m, -1, 1, th.gold); vineCorner(c, m, H - m, 1, -1, th.gold); vineCorner(c, W - m, H - m, -1, -1, th.gold); }
    if (th.circles) modernCircles(c, W, H);
    if (th.watermark) {
      c.save(); c.globalAlpha = 0.35; c.strokeStyle = th.gold; c.lineWidth = 1.6; c.textAlign = "center";
      c.font = "bold " + Math.round(H * 0.42) + "px 'Amiri','Noto Naskh Arabic',serif";
      c.strokeText(((o.title ?? $("c-title")?.value.trim()) || oc.title).split(" ")[0], W / 2, H * 0.62);
      c.restore();
    }

    const cx = W / 2, isS = H > 1200;
    const yOrn = isS ? H * 0.20 : H * 0.19, yKick = isS ? H * 0.31 : H * 0.30, yTitle = isS ? H * 0.42 : H * 0.46;
    c.textAlign = "center"; c.direction = "rtl";

    ornament(c, oc.motif, cx, yOrn, th.gold, th.ink);

    /* خط زخرفي صغير فوق العنوان */
    c.strokeStyle = th.gold; c.globalAlpha = 0.7; c.lineWidth = 2;
    c.beginPath(); c.moveTo(cx - 180, yKick - 44); c.lineTo(cx - 60, yKick - 44); c.moveTo(cx + 60, yKick - 44); c.lineTo(cx + 180, yKick - 44); c.stroke();
    starPath(c, cx - 200, yKick - 44, 8, 0); c.fillStyle = th.gold; c.fill();
    starPath(c, cx + 200, yKick - 44, 8, 0); c.fill(); c.globalAlpha = 1;

    c.fillStyle = th.dim; c.font = "600 44px 'Amiri','Noto Naskh Arabic',serif";
    c.fillText(oc.kicker, cx, yKick);

    const title = (o.title ?? $("c-title")?.value.trim()) || oc.title;
    const fs = o.fontScale ?? fontScale;
    c.fillStyle = th.ink; c.font = "bold " + Math.round(128 * fs) + "px 'Amiri','Noto Naskh Arabic',serif";
    let lines = wrapLines(c, title, W - 260);
    if (lines.length > 2) { c.font = "bold " + Math.round(100 * fs) + "px 'Amiri','Noto Naskh Arabic',serif"; lines = wrapLines(c, title, W - 260); }
    lines.forEach((s, i) => c.fillText(s, cx, yTitle + i * 150 - (lines.length - 1) * 75));

    const sub = (o.sub ?? $("c-sub")?.value.trim()) || oc.sub;
    c.fillStyle = th.dim; c.font = "52px 'Amiri','Noto Naskh Arabic',serif";
    const sl = wrapLines(c, sub, W - 300);
    const ySub = yTitle + lines.length * 75 + (isS ? 110 : 92);
    sl.forEach((s, i) => c.fillText(s, cx, ySub + i * 74));

    /* إلى / من */
    const to = o.to ?? $("c-to")?.value.trim(), from = o.from ?? $("c-from")?.value.trim();
    let yN = ySub + sl.length * 74 + 46;
    c.font = "46px 'Amiri','Noto Naskh Arabic',serif"; c.fillStyle = th.ink;
    if (to) { c.fillText("إلى: " + to, cx, yN); yN += 66; }
    if (from) { c.fillStyle = th.dim; c.fillText("من: " + from, cx, yN); yN += 66; }

    /* التوقيع */
    const yB = H - (isS ? 120 : 96);
    c.strokeStyle = th.gold; c.globalAlpha = 0.5; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(cx - 150, yB - 64); c.lineTo(cx + 150, yB - 64); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = th.dim; c.font = "600 40px 'Amiri','Noto Naskh Arabic',serif";
    c.fillText("مِرفاق", cx, yB);
  }

  /* ---------- الواجهة ---------- */
  function blob(cb) { $("c-card").toBlob(cb, "image/png"); }
  function refresh() { draw($("c-card")); }

  function thumbs() {
    const g = $("c-designs"); if (!g) return;
    g.innerHTML = "";
    OCCASIONS.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cardx-thumb" + (o === occ ? " on" : "");
      b.setAttribute("aria-label", o.name);
      const t = document.createElement("canvas"); t.width = 270; t.height = 270;
      const span = document.createElement("span"); span.textContent = o.name;
      b.append(t, span); g.appendChild(b);
      const t0 = THEMES[0];
      draw(t, { occ: o, theme: t0, story: false, title: "", sub: "", to: "", from: "" });
      const ctx = t.getContext("2d"); ctx.drawImage(t, 0, 0);
      b.onclick = () => {
        occ = o;
        $("c-title").value = ""; $("c-sub").value = "";
        g.querySelectorAll(".cardx-thumb").forEach((x) => x.classList.remove("on"));
        b.classList.add("on"); refresh();
      };
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sel = $("c-theme");
    if (sel) {
      sel.innerHTML = THEMES.map((t, i) => `<option value="${i}">${t.name}</option>`).join("");
      sel.addEventListener("input", () => { theme = THEMES[+sel.value]; thumbs(); refresh(); });
    }
    ["c-title", "c-sub", "c-to", "c-from"].forEach((i) => $(i) && $(i).addEventListener("input", refresh));
    const sz = $("c-size");
    if (sz) sz.addEventListener("input", () => { story = sz.value === "story"; refresh(); });
    const ph = $("c-photo");
    if (ph) ph.addEventListener("change", () => {
      const f = ph.files && ph.files[0];
      if (!f) { photoImg = null; refresh(); return; }
      const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { photoImg = im; refresh(); }; im.src = r.result; };
      r.readAsDataURL(f);
    });
    const phx = $("c-photo-x");
    if (phx) phx.onclick = () => { photoImg = null; if (ph) ph.value = ""; refresh(); };
    const fr = $("c-font");
    if (fr) fr.addEventListener("input", () => { fontScale = +fr.value / 100; refresh(); });
    thumbs(); refresh();
    if (document.fonts) document.fonts.ready.then(() => { thumbs(); refresh(); });
    $("c-save").onclick = () => blob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "mirfaq-card.png"; a.click(); });
    $("c-share").onclick = () => blob((b) => { const f = new File([b], "mirfaq-card.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else $("c-save").onclick(); });
  });

  window.__mfcards = { draw, OCCASIONS, THEMES };
})();
