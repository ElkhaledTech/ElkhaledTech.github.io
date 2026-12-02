/* قسم الدعم: الأرقام وحالة التشغيل تأتي من config.json (لوحة التحكم). لا مدفوعات داخل التطبيق. */
(function () {
  const METHODS = [["fawry", "فوري", "fawry"], ["etisalat", "اتصالات كاش", "etisalat"]];
  const pick = (v) => (v && typeof v === "object") ? (v.ar || v.en || "") : (typeof v === "string" ? v : "");
  const clean = (n) => String(n || "").replace(/[^0-9+]/g, "").slice(0, 20);
  const fmt = (n) => (/^[0-9]{16}$/.test(n) ? n.replace(/(\d{4})(?=\d)/g, "$1 ") : n);
  /* --- دعم تطوير التطبيق (صدقة جارية) --- */
  function drawApp() {
    const box = document.getElementById("dn-app"); if (!box) return;
    box.innerHTML = "";
    const d = (window.mfRemote || {}).donate || {};
    const sup = d.appSupport || {};
    if (sup.on === false) return;
    const M = d.methods || {};
    const AMOUNTS = [10, 25, 50, 100];
    let amount = 25;

    const card = document.createElement("div"); card.className = "card dn-app";

    const h = document.createElement("h2"); h.className = "dn-app-t";
    h.innerHTML = '<i data-icon="seedling" data-icon-size="22"></i> صدقة جارية: ادعم مِرفاق';
    card.appendChild(h);

    const intro = document.createElement("p"); intro.className = "dn-app-intro";
    intro.textContent = pick(sup.intro) || "مِرفاق تطبيق مجاني بلا إعلانات مزعجة. تبرعك صدقة جارية تساعدنا على تطويره.";
    card.appendChild(intro);
    const np = document.createElement("p"); np.className = "dn-noprofit";
    np.textContent = "مِرفاق مجاني بالكامل وبلا إعلانات، ولا تربح شركة الخالد تك منه أي مبلغ؛ كل تبرع يُنفق على تطوير التطبيق وتشغيله فقط.";
    card.appendChild(np);

    // أين يذهب تبرعك
    const goes = document.createElement("div"); goes.className = "dn-goes";
    const gt = document.createElement("strong"); gt.textContent = "تبرعك يذهب إلى:"; goes.appendChild(gt);
    [["gear", "تطوير مزايا جديدة وتحسين التطبيق"], ["headphones", "مصادر صوتية ومحتوى موثوق"], ["download", "تكاليف التشغيل والخوادم"], ["check", "دعم الهواتف الضعيفة والقديمة"]].forEach(([ic, tx]) => {
      const r = document.createElement("div"); r.className = "dn-go";
      r.innerHTML = '<i data-icon="' + ic + '" data-icon-size="18"></i><span></span>';
      r.querySelector("span").textContent = tx; goes.appendChild(r);
    });
    card.appendChild(goes);

    // مبالغ مقترحة
    const am = document.createElement("div"); am.className = "dn-amounts";
    const step = document.createElement("p"); step.className = "dn-step";
    function setAmount(a, btn) {
      amount = a;
      am.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === btn));
      step.textContent = a > 0
        ? "حوّل " + a + " جنيه بأي وسيلة من التالية:"
        : "حوّل أي مبلغ تراه مناسباً بأي وسيلة من التالية:";
    }
    AMOUNTS.forEach((a) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "dn-am" + (a === amount ? " on" : "");
      b.textContent = a + " ج";
      b.onclick = () => setAmount(a, b);
      am.appendChild(b);
    });
    const other = document.createElement("button"); other.type = "button"; other.className = "dn-am";
    other.textContent = "مبلغ آخر";
    other.onclick = () => setAmount(0, other);
    am.appendChild(other);
    card.appendChild(am);
    setAmount(amount, [...am.querySelectorAll(".dn-am")].find((b) => b.textContent === amount + " ج"));
    card.appendChild(step);

    // وسائل التحويل (من config.json)
    const METHODS2 = [["vodafone", "فودافون كاش"], ["instapay", "إنستاباي"], ["fawry", "فوري"], ["etisalat", "اتصالات كاش"]];
    METHODS2.forEach(([k, label]) => {
      const m = M[k] || {}; if (m.on === false) return;
      const lab = document.createElement("small"); lab.textContent = label + (m.name ? " (" + m.name + ")" : "");
      lab.className = "dn-lab"; card.appendChild(lab);
      const num = clean(m.number);
      if (num) {
        const r = document.createElement("div"); r.className = "dn-num" + (num.length > 12 ? " long" : "");
        const sp = document.createElement("span"); sp.className = "mf-ltr"; sp.textContent = fmt(num);
        const bt = document.createElement("button"); bt.type = "button"; bt.className = "btn small"; bt.textContent = "نسخ الرقم";
        bt.onclick = () => copyTxt(num, bt);
        r.appendChild(sp); r.appendChild(bt); card.appendChild(r);
      } else {
        const r = document.createElement("div"); r.className = "dn-soon";
        r.textContent = "يُعلن رقم التحويل هنا قريباً"; card.appendChild(r);
      }
    });

    const st = document.createElement("p"); st.className = "dn-stmt";
    st.textContent = "يستلم التبرعات فريق الخالد تك، مطوّر مِرفاق، وتُستخدم حصرياً لتطوير التطبيق وتشغيله. لا توجد مدفوعات داخل التطبيق؛ التحويل يتم من محفظتك مباشرة.";
    card.appendChild(st);
    const w = document.createElement("p"); w.className = "cal-note";
    w.textContent = "انسخ الأرقام من هذه الصفحة فقط، ولا تثق في رقم يصلك في رسالة تدّعي أنها من مِرفاق.";
    card.appendChild(w);

    box.appendChild(card);
    if (window.mfIcons) mfIcons(card);
  }
  function draw() {
    const box = document.getElementById("dn-body"); if (!box) return;
    const d = (window.mfRemote || {}).donate || {};
    box.innerHTML = "";
    if (d.on === false) {
      const c = document.createElement("div"); c.className = "card dn-closed";
      c.innerHTML = "<h2>قسم الدعم متوقف مؤقتاً</h2><p></p>";
      c.querySelector("p").textContent = pick(d.closedMessage) || "نعمل على صيانة هذا القسم. جزاكم الله خيراً على نيّتكم، وسيعود قريباً بإذن الله.";
      box.appendChild(c); return;
    }
    const M = d.methods || {};
    const intro = formalText(pick(d.intro), FORMAL_INTRO);
    const camps = (Array.isArray(d.campaigns) ? d.campaigns.filter((c) => c && c.name) : []).map(formalCamp);
    const nums = METHODS.map(([k, label]) => ({ label, num: clean((M[k] || {}).number), on: (M[k] || {}).on !== false })).filter((x) => x.on && x.num);
    if (!camps.length && !nums.length) return;
    const head = document.createElement("div"); head.className = "card dn-camp-head";
    const h = document.createElement("h2"); h.innerHTML = '<i data-icon="gift" data-icon-size="20"></i> حملات الخالد تك'; head.appendChild(h);
    if (intro) { const p = document.createElement("p"); p.className = "dn-camp-intro"; p.textContent = intro; head.appendChild(p); }
    box.appendChild(head);
    camps.forEach((c) => {
      const card = document.createElement("div"); card.className = "card dn-camp";
      const t = document.createElement("div"); t.className = "dn-camp-t";
      const icn = document.createElement("i"); icn.className = "dn-camp-ic"; icn.setAttribute("data-icon", "gift"); icn.setAttribute("data-icon-size", "20"); t.appendChild(icn);
      const n = document.createElement("strong"); n.textContent = c.name; t.appendChild(n);
      if (c.code) { const cd = document.createElement("button"); cd.type = "button"; cd.className = "dn-code"; cd.textContent = "الكود: " + c.code; cd.onclick = () => copyTxt(c.code, cd); t.appendChild(cd); }
      card.appendChild(t);
      if (c.desc) { const dsc = document.createElement("p"); dsc.textContent = c.desc; card.appendChild(dsc); }
      box.appendChild(card);
    });
    if (window.mfIcons) mfIcons(box);
    if (nums.length) {
      const how = document.createElement("div"); how.className = "card dn-how";
      const hh = document.createElement("h3"); hh.innerHTML = '<i data-icon="hands" data-icon-size="18"></i> كيف تتبرع للحملة'; how.appendChild(hh);
      const stp = document.createElement("div"); stp.className = "dn-steps";
      [["١", "انسخ رقم التحويل"], ["٢", "حوّل المبلغ من محفظتك"], ["٣", "اكتب رمز الحملة في الملاحظات"]].forEach(([k, tx]) => {
        const d = document.createElement("div"); d.className = "dn-step-i";
        const b = document.createElement("b"); b.textContent = k;
        const sp = document.createElement("span"); sp.textContent = tx;
        d.appendChild(b); d.appendChild(sp); stp.appendChild(d);
      });
      how.appendChild(stp);
      const st = document.createElement("p"); st.textContent = "حوّل المبلغ إلى أحد الأرقام التالية، واكتب رمز الحملة في ملاحظات التحويل ليصل إلى الحملة الصحيحة."; how.appendChild(st);
      nums.forEach((x) => {
        const lab = document.createElement("small"); lab.textContent = x.label; lab.className = "dn-lab"; how.appendChild(lab);
        const r = document.createElement("div"); r.className = "dn-num" + (x.num.length > 12 ? " long" : "");
        const sp = document.createElement("span"); sp.className = "mf-ltr"; sp.textContent = fmt(x.num);
        const bt = document.createElement("button"); bt.type = "button"; bt.className = "btn small"; bt.textContent = "نسخ الرقم";
        bt.onclick = () => copyTxt(x.num, bt);
        r.appendChild(sp); r.appendChild(bt); how.appendChild(r);
      });
      const w = document.createElement("p"); w.className = "cal-note"; w.textContent = "انسخ الأرقام من هذه الصفحة فقط، ولا تثق في رقم يصلك على رسالة تدّعي أنها من مِرفاق."; how.appendChild(w);
      box.appendChild(how);
    }
  }
  /* دليل الجهات الخيرية: بيانات من المواقع الرسمية للجهات فقط (راجعها الموقع الرسمي قبل أي تحويل). مِرفاق لا يجمع أي مبالغ. */
  const CHARITIES = [
 {
  "g": "hosp",
  "n": "مستشفى 57357 لسرطان الأطفال",
  "logo": "",
  "site": "57357.org",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن",
    "v": "19057"
   }
  ],
  "link": "https://www.57357.org/donate",
  "note": ""
 },
 {
  "g": "hosp",
  "n": "مستشفى مجدي يعقوب للقلب - أسوان",
  "logo": "img/charity/myf.webp",
  "site": "myf-egypt.org",
  "ch": [],
  "link": "https://myf-egypt.org/",
  "note": "لم أجد رقماً رسمياً مؤكداً على موقعهم. افتح صفحة التبرع الرسمية."
 },
 {
  "g": "hosp",
  "n": "مستشفى بهية للكشف عن سرطان الثدي",
  "logo": "",
  "site": "baheya.org",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن العام",
    "v": "16602"
   },
   {
    "t": "tel",
    "l": "مساعدة في التبرع",
    "v": "01000213531"
   }
  ],
  "link": "https://baheya.org/donate/",
  "note": ""
 },
 {
  "g": "hosp",
  "n": "مستشفى الناس الخيري",
  "logo": "",
  "site": "alnas-hospital.com",
  "ch": [
   {
    "t": "tel",
    "l": "خط الاتصال",
    "v": "16441"
   }
  ],
  "link": "https://www.alnas-hospital.com/ar/donate-now",
  "note": ""
 },
 {
  "g": "hosp",
  "n": "مستشفى أبو الريش للأطفال",
  "logo": "img/charity/aburish.webp",
  "site": "egypt-aburish.org",
  "ch": [],
  "link": "https://www.egypt-aburish.org/donate.php",
  "note": "لم أضع رقماً لأن صفحتهم لا توضح رقماً مخصصاً للتبرع. افتح صفحة التبرع الرسمية."
 },
 {
  "g": "hosp",
  "n": "مستشفى شفاء الأورمان - الأقصر",
  "logo": "",
  "site": "shefaorman.org",
  "ch": [
   {
    "t": "wa",
    "l": "واتساب للتبرع (من خبر على موقعهم)",
    "v": "01204777604"
   }
  ],
  "link": "https://www.shefaorman.org/",
  "note": "الرقم من خبر قديم نسبياً على موقعهم، تأكد من الموقع قبل التحويل."
 },
 {
  "g": "hosp",
  "n": "مستشفى الزهراوان الخيري",
  "logo": "img/charity/zahrawan.webp",
  "site": "alzahrawan.org",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن",
    "v": "19466"
   },
   {
    "t": "wa",
    "l": "واتساب للتبرع",
    "v": "01099988800"
   },
   {
    "t": "bank",
    "l": "بنك مصر - فرع الثورة - رقم الحساب",
    "v": "1600001000011144"
   },
   {
    "t": "bank",
    "l": "IBAN بنك مصر",
    "v": "EG980002016001600001000011144"
   }
  ],
  "link": "https://alzahrawan.org/pages/dom",
  "note": "التحويل البنكي من حساب في بنك مصري فقط، حسب موقعهم."
 },
 {
  "g": "hosp",
  "n": "مستشفى 500 500 لعلاج الأورام",
  "logo": "",
  "site": "",
  "ch": [],
  "link": "",
  "note": "لم أصل لموقع رسمي لهم أو قناة تبرع مؤكدة، فلم أضع رقماً. ابحث عن موقعهم الرسمي مباشرة."
 },
 {
  "g": "hosp",
  "n": "مستشفيات قصر العيني - جامعة القاهرة",
  "logo": "img/charity/kasr.webp",
  "site": "medicine.cu.edu.eg",
  "ch": [
   {
    "t": "bank",
    "l": "تبرعات مستشفيات جامعة القاهرة - IBAN",
    "v": "EG070001000100000009450761767"
   }
  ],
  "link": "https://medicine.cu.edu.eg/donation/",
  "note": "الحساب كما هو منشور على صفحة التبرع بكلية الطب جامعة القاهرة."
 },
 {
  "g": "food",
  "n": "بنك الطعام المصري",
  "logo": "img/charity/efb.webp",
  "site": "efb.eg",
  "ch": [],
  "link": "https://www.efb.eg/ar",
  "note": "لم أجد رقماً أو صفحة تبرع مؤكدة، افتح موقعهم الرسمي."
 },
 {
  "g": "food",
  "n": "بنك الكساء المصري",
  "logo": "img/charity/clothing.webp",
  "site": "egyptianclothingbank.org",
  "ch": [],
  "link": "https://egyptianclothingbank.org/ar/donation-now",
  "note": "لم أجد رقماً رسمياً، صفحة التبرع الرسمية أعلاه."
 },
 {
  "g": "org",
  "n": "مؤسسة مصر الخير",
  "logo": "",
  "site": "mekeg.org",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن (24/7)",
    "v": "16140"
   }
  ],
  "link": "https://mekeg.org/",
  "note": ""
 },
 {
  "g": "org",
  "n": "جمعية رسالة",
  "logo": "img/charity/resala.webp",
  "site": "resala.org",
  "ch": [],
  "link": "https://resala.org/",
  "note": "لم أستخرج رقماً مؤكداً من موقعهم، افتح الموقع الرسمي."
 },
 {
  "g": "org",
  "n": "جمعية الأورمان",
  "logo": "img/charity/orman.webp",
  "site": "dar-alorman.com",
  "ch": [
   {
    "t": "tel",
    "l": "خط الاستفسارات",
    "v": "19455"
   }
  ],
  "link": "https://www.dar-alorman.com/donate",
  "note": ""
 },
 {
  "g": "org",
  "n": "بيت الزكاة والصدقات",
  "logo": "img/charity/zakat.webp",
  "site": "baitzakat.org.eg",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن",
    "v": "15111"
   },
   {
    "t": "sms",
    "l": "رسالة SMS بكلمة (زكاة أو صدقة أو وقف) على الرقم",
    "v": "15111"
   }
  ],
  "link": "https://www.baitzakat.org.eg/ar/donationChannels",
  "note": "تكلفة الرسالة 20 جنيهاً حسب موقعهم."
 },
 {
  "g": "org",
  "n": "مؤسسة مرسال",
  "logo": "img/charity/mersal.webp",
  "site": "mersal-ngo.org",
  "ch": [
   {
    "t": "tel",
    "l": "للتواصل",
    "v": "19340"
   },
   {
    "t": "tel",
    "l": "للتواصل",
    "v": "01200002870"
   }
  ],
  "link": "https://mersal-ngo.org/Donation",
  "note": "صفحتهم تعرض وسائل التبرع (إنستاباي، محافظ، فوري) بنموذج، لا أرقام ثابتة."
 },
 {
  "g": "org",
  "n": "مؤسسة صناع الحياة",
  "logo": "img/charity/lifemakers.webp",
  "site": "lifemakers.org",
  "ch": [
   {
    "t": "tel",
    "l": "الهاتف",
    "v": "16563"
   }
  ],
  "link": "https://donate.lifemakers.org/Donate/DetailsAr/2",
  "note": ""
 },
 {
  "g": "org",
  "n": "الهلال الأحمر المصري",
  "logo": "img/charity/rc.webp",
  "site": "egyptianrc.org",
  "ch": [],
  "link": "https://www.egyptianrc.org/ar/donation",
  "note": "لم أستخرج رقماً من موقعهم، صفحة التبرع الرسمية أعلاه."
 },
 {
  "g": "org",
  "n": "صندوق تحيا مصر",
  "logo": "",
  "site": "tahyamisrfund.org",
  "ch": [
   {
    "t": "tel",
    "l": "الخط الساخن",
    "v": "15118"
   }
  ],
  "link": "https://www.tahyamisrfund.org/",
  "note": ""
 },
 {
  "g": "org",
  "n": "مبادرة حياة كريمة (مؤسسة حياة كريمة)",
  "logo": "",
  "site": "hayakarima.com",
  "ch": [],
  "link": "https://hayakarima.com/donation-cat/6",
  "note": "لم أستخرج رقماً، صفحة التبرع الرسمية أعلاه."
 }
];
  const GROUPS = { hosp: "مستشفيات ورعاية صحية", food: "إطعام وكساء", org: "جمعيات ومؤسسات" };
  /* الفصحى: تُستبدل نصوص لوحة التحكم العامية بصيغة فصيحة، دون تغيير الأرقام أو الأكواد أو الروابط */
  const EGY = /(^|\s)(دي|ده|دول|دلوقتي|مش|عشان|ازاي|إزاي|كده|خلاص|حاجة|كمان|برضو|لسه|اللي|بت|هت|بتاع|اكفال|أكفال|هدوم|الشتا|تدفّي|تدفي|بتساعد|بتجمع|بيها|من غير|ينفع)(\s|$)/;
  const FORMAL_INTRO = "تجمع الخالد تك تبرعات هذه الحملات، وتشتري بها المساعدات وتوصّلها إلى مستحقيها بنفسها، دون أن تقتطع أي مبلغ لنفسها.";
  const FORMAL_CAMPS = {
    c1: { name: "إفطار صائم", desc: "ساهم في وجبة إفطار كاملة لصائم." },
    c2: { name: "الملابس", desc: "ملابس تستر محتاجاً." },
    c3: { name: "الغطاء والدفء", desc: "غطاء وبطاطين تدفئ كل محتاج في برد الشتاء." },
    c4: { name: "كفالة الأيتام", desc: "حملة كفالة الأيتام تساهم في رعاية الأيتام." }
  };
  const formalText = (t, alt) => (typeof t === "string" && EGY.test(t) && alt) ? alt : t;
  const formalCamp = (c) => {
    const f = FORMAL_CAMPS[c.id] || (c.code === "غطا" ? FORMAL_CAMPS.c3 : c.code === "يتيم" ? FORMAL_CAMPS.c4 : null);
    if (!f) return c;
    return Object.assign({}, c, { name: f.name, desc: f.desc });
  };
  function copyTxt(v, btn) { (async () => { let ok = false; try { await navigator.clipboard.writeText(v); ok = true; } catch (e) {} if (ok) { const o = btn.textContent; btn.textContent = "تم"; setTimeout(() => { btn.textContent = o; }, 1500); } else { try { await mfUI.prompt("انسخ:", v); } catch (e) {} } })(); }
  function drawCharities() {
    const box = document.getElementById("dn-charities"); if (!box) return;
    box.innerHTML = "";
    const head = document.createElement("div"); head.className = "card dn-dir-head";
    const h = document.createElement("h2"); h.innerHTML = '<i data-icon="hands" data-icon-size="20"></i> جهات خيرية ومستشفيات'; head.appendChild(h);
    const k = document.createElement("div"); k.className = "dn-channel";
    k.innerHTML = "<strong></strong><span></span>";
    k.querySelector("strong").textContent = "الخالد تك مجرد قناة تعريف بهذه الجهات";
    k.querySelector("span").textContent = "لا يستلم مِرفاق ولا الخالد تك أي مبلغ من التحويلات إلى هذه الجهات، ولا يأخذ منها شيئاً. تذهب أموالك مباشرة إلى الجهة نفسها عبر قنواتها الرسمية.";
    head.appendChild(k);
    const p = document.createElement("p"); p.textContent = "الأرقام والروابط أدناه منقولة من المواقع الرسمية للجهات وقد تتغير، فتأكد منها من موقع الجهة نفسه قبل أي تحويل. الجهة التي لا يظهر لها رقم لم أجد لها قناة مؤكدة من مصدرها الرسمي.";
    head.appendChild(p); box.appendChild(head);
    Object.keys(GROUPS).forEach((g) => {
      const gh = document.createElement("div"); gh.className = "dn-ghead";
      gh.innerHTML = '<i data-icon="' + (g === "hosp" ? "hands" : g === "food" ? "gift" : "rosette") + '" data-icon-size="18"></i><b></b><span class="dn-gn"></span>';
      gh.querySelector("b").textContent = GROUPS[g];
      gh.querySelector(".dn-gn").textContent = CHARITIES.filter((c) => c.g === g).length + " جهة";
      box.appendChild(gh);
      CHARITIES.filter((c) => c.g === g).forEach((c) => {
        const card = document.createElement("div"); card.className = "card dn-ch";
        const top = document.createElement("div"); top.className = "dn-ch-top";
        const lg = document.createElement("div"); lg.className = "dn-logo";
        const monoIc = (c.g === "hosp") ? "hands" : (c.g === "food" ? "gift" : "rosette");
        if (c.logo) { const im = document.createElement("img"); im.src = c.logo; im.alt = ""; im.loading = "lazy"; im.onerror = () => { lg.classList.add("mono"); lg.innerHTML = '<i data-icon="' + monoIc + '" data-icon-size="22"></i>'; im.remove(); }; lg.appendChild(im); } else { lg.classList.add("mono"); lg.innerHTML = '<i data-icon="' + monoIc + '" data-icon-size="22"></i>'; }
        const nm = document.createElement("strong"); nm.textContent = c.n;
        top.appendChild(lg); top.appendChild(nm); card.appendChild(top);
        c.ch.forEach((x) => {
          const r = document.createElement("div"); r.className = "dn-chrow";
          const lab = document.createElement("small"); lab.textContent = x.l; r.appendChild(lab);
          const line = document.createElement("div"); line.className = "dn-chline";
          const v = document.createElement((x.t === "tel") ? "a" : "span"); v.className = "mf-ltr dn-chv"; v.textContent = x.v;
          if (x.t === "tel") v.href = "tel:" + x.v;
          const bt = document.createElement("button"); bt.type = "button"; bt.className = "btn small"; bt.textContent = "نسخ"; bt.onclick = () => copyTxt(x.v, bt);
          line.appendChild(v); line.appendChild(bt); r.appendChild(line); card.appendChild(r);
        });
        if (c.note) { const n = document.createElement("p"); n.className = "cal-note dn-chnote"; n.textContent = c.note; card.appendChild(n); }
        if (c.link) { const a = document.createElement("a"); a.className = "btn small dn-chlink"; a.href = c.link; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "الصفحة الرسمية"; card.appendChild(a); }
        box.appendChild(card);
      });
    });
    const note = document.createElement("div"); note.className = "card dn-note";
    const q = document.createElement("p"); q.className = "cal-note";
    q.textContent = "شعارات الجهات ملك لأصحابها، وتُعرض هنا للتعريف فقط. قال تعالى: «وَمَا تُنفِقُوا مِنْ خَيْرٍ فَإِنَّ اللَّهَ بِهِ عَلِيمٌ» (البقرة: 273).";
    note.appendChild(q); box.appendChild(note);
    if (window.mfIcons) mfIcons(box);
  }

  document.addEventListener("DOMContentLoaded", () => { draw();
  drawApp(); drawCharities();
  if (window.mfIcons) mfIcons(document.getElementById("donate-main")); });
  window.addEventListener("mfconfig", () => { draw(); drawApp(); });
})();
