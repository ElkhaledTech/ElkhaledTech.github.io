/* =========================================
   مكتبة أيقونات SVG مدمجة - مِرفاق
   تعمل بدون إنترنت وبدون خطوط إيموجي
   الاستخدام: <i data-icon="moon"></i>
========================================= */

const MIRFAQ_ICONS = {
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M4.3 4.3l1.7 1.7M18 18l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.3 19.7 6 18M18 6l1.7-1.7"/>',
    focus: '<path d="M3 7.2V5a2 2 0 0 1 2-2h2.2M16.8 3H19a2 2 0 0 1 2 2v2.2M21 16.8V19a2 2 0 0 1-2 2h-2.2M7.2 21H5a2 2 0 0 1-2-2v-2.2"/><circle cx="12" cy="12" r="3.2"/>',
    list: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h9"/>',
    star: '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z"/>',
    mosque: '<path d="M12 3.2c-2.8 2-4.6 3.8-4.6 6.1v1.2H4.4v9.7h15.2v-9.7h-3V9.3c0-2.3-1.8-4.1-4.6-6.1z"/><path d="M2.2 20.2h19.6M10.4 20.2v-3.4a1.6 1.6 0 0 1 3.2 0v3.4"/>',
    kaaba: '<rect x="4.5" y="6" width="15" height="13" rx="1"/><path d="M4.5 9.6h15M12 6v3.6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    beads: '<circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/><path d="M7.1 12h2.8M14.1 12h2.8M12 5.6v2.3M12 16.1v2.3"/>',
    book: '<path d="M12 6.5C10 4.6 7 4.2 3.5 4.8v13.4c3.5-.6 6.5-.2 8.5 1.6 2-1.8 5-2.2 8.5-1.6V4.8C17 4.2 14 4.6 12 6.5z"/><path d="M12 6.5v13.3"/>',
    chart: '<path d="M4 20h16"/><rect x="5.5" y="11" width="3.4" height="9" rx="1"/><rect x="10.3" y="6.5" width="3.4" height="13.5" rx="1"/><rect x="15.1" y="9" width="3.4" height="11" rx="1"/>',
    trophy: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 5H4.8v1.2A3.2 3.2 0 0 0 8 9.4M16 5h3.2v1.2A3.2 3.2 0 0 1 16 9.4M12 12.5v3M8.5 19.5h7M9.8 15.5h4.4l.8 4H9z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M4.1 4.1l1.8 1.8M18.1 18.1l1.8 1.8M2.8 12h2.6M18.6 12h2.6M4.1 19.9l1.8-1.8M18.1 5.9l1.8-1.8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2"/><circle cx="12" cy="7.6" r="0.4" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.6V12l3.6 2.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9.6h17M8 2.8V6M16 2.8V6"/>',
    drop: '<path d="M12 3c3.5 4.2 6 7.2 6 10a6 6 0 0 1-12 0c0-2.8 2.5-5.8 6-10z"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 6.5"/>',
    flame: '<path d="M12 3c1 3 5.5 5.6 5.5 10a5.5 5.5 0 0 1-11 0c0-2 1-3.6 2.2-5C9.4 9.6 10.6 10.8 11 12.4 12.6 10.6 12.6 6.8 12 3z"/>',
    gem: '<path d="M7 4h10l3.5 5L12 20.5 3.5 9z"/><path d="M3.5 9h17M9.5 9L12 4.5 14.5 9 12 20.5"/>',
    seedling: '<path d="M12 21v-8"/><path d="M12 13C12 8.5 8.5 6 4 6c0 4.5 3.5 7 8 7z"/><path d="M12 11c0-4 3-6.5 7.5-6.5 0 4-3 6.5-7.5 6.5z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 2.6H4.4z"/><path d="M10 21.2a2.1 2.1 0 0 0 4 0"/>',
    crescent_star: '<path d="M20 13.2A8.3 8.3 0 1 1 10.8 4a6.6 6.6 0 0 0 9.2 9.2z"/><path d="M17.8 3.4l.8 1.7 1.9.3-1.4 1.3.3 1.9-1.6-.9-1.7.9.4-1.9-1.4-1.3 1.9-.3z"/>',
    hands: '<path d="M7 21v-6.5L4.5 12a1.6 1.6 0 0 1 2.6-1.8L9 12.4V5a1.6 1.6 0 0 1 3.2 0v6"/><path d="M12.2 11V4a1.6 1.6 0 0 1 3.2 0v7.5"/><path d="M15.4 11.5V6.6a1.6 1.6 0 0 1 3.2 0V15a6.5 6.5 0 0 1-6.5 6h-.2"/>',
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    pause: '<path d="M7 4.5h3.4v15H7zM13.6 4.5H17v15h-3.4z"/>',
    download: '<path d="M12 3.5v11M7.5 10l4.5 4.5L16.5 10M4.5 20h15"/>',
    index: '<path d="M4 5.5h16M4 12h16M4 18.5h10"/><circle cx="19" cy="18.5" r="1.6"/>',
    quran: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 7.6l1.1 2.2 2.4.4-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.4z"/>',
    headphones: '<path d="M4 14.5v-2.5a8 8 0 0 1 16 0v2.5"/><rect x="3" y="13.5" width="4.2" height="6.5" rx="1.8"/><rect x="16.8" y="13.5" width="4.2" height="6.5" rx="1.8"/>',
    bookmark: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1V21l-6.5-3.6L5.5 21V4.5a1 1 0 0 1 1-1z"/>',
    gift: '<rect x="3.5" y="10" width="17" height="10.5" rx="1.6"/><path d="M2.5 6.8h19V10h-19zM12 6.8v13.7M12 6.8c-2.1 0-4.6-.8-4.6-2.9a1.9 1.9 0 0 1 3.6-.7c.5 1 .9 3.6 1 3.6zm0 0c2.1 0 4.6-.8 4.6-2.9a1.9 1.9 0 0 0-3.6-.7c-.5 1-.9 3.6-1 3.6z"/>',
    rosette: '<circle cx="12" cy="12" r="2.8"/><path d="M12 2.8c.9 1.4.9 2.8 0 4.2-.9-1.4-.9-2.8 0-4.2zM12 17c.9 1.4.9 2.8 0 4.2-.9-1.4-.9-2.8 0-4.2zM2.8 12c1.4-.9 2.8-.9 4.2 0-1.4.9-2.8.9-4.2 0zM17 12c1.4-.9 2.8-.9 4.2 0-1.4.9-2.8.9-4.2 0zM5.5 5.5c1.6.2 2.8 1.2 3.4 2.7-1.6-.2-2.9-1.1-3.4-2.7zM15.1 15.8c1.6.2 2.8 1.2 3.4 2.7-1.6-.2-2.9-1.1-3.4-2.7zM18.5 5.5c-.5 1.6-1.8 2.5-3.4 2.7.6-1.5 1.8-2.5 3.4-2.7zM8.9 15.8c-.6 1.5-1.8 2.5-3.4 2.7.5-1.6 1.8-2.5 3.4-2.7z"/>',
    alarm: '<circle cx="12" cy="13.5" r="7.2"/><path d="M12 9.8v3.9l2.8 1.7M5 3.8 3.2 6.4M19 3.8l1.8 2.6"/>',
    cloche: '<path d="M3.5 17.5h17M12 8a6.5 6.5 0 0 1 6.5 6.5v1H5.5v-1A6.5 6.5 0 0 1 12 8zM12 8V6M10.3 5h3.4"/>',
    sparkle: '<path d="M12 3.5 13.9 10.1 20.5 12 13.9 13.9 12 20.5 10.1 13.9 3.5 12 10.1 10.1z"/>',
    scale: '<path d="M12 3.5V20M8.5 20.5h7M12 5.8 4.8 7.6M12 5.8l7.2 1.8"/><path d="M4.8 7.6 2.4 13.4a2.8 2.8 0 0 0 4.8 0zM19.2 7.6l-2.4 5.8a2.8 2.8 0 0 0 4.8 0z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.2a2.7 2.7 0 1 1 3.7 2.5c-.8.4-1.1 1-1.1 1.9v.2"/><circle cx="12" cy="17.2" r="0.5" fill="currentColor"/>',
};

function mirfaqIcon(name, size) {
    const body = MIRFAQ_ICONS[name];
    if (!body) return "";
    const s = size || 20;
    return '<svg class="mf-icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        body + "</svg>";
}

/* الأداء: تحليل كل أيقونة مرة واحدة ثم استنساخ العقدة، بدل إعادة تحليل SVG لكل عنصر */
const __mfIconCache = {};
function mfIconNode(name, size) {
    const k = name + "|" + size;
    let tpl = __mfIconCache[k];
    if (!tpl) {
        const d = document.createElement("div");
        d.innerHTML = mirfaqIcon(name, size);
        tpl = __mfIconCache[k] = d.firstElementChild;
    }
    return tpl ? tpl.cloneNode(true) : null;
}

function mfIcons(root) {
    const list = (root || document).querySelectorAll("[data-icon]");
    for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (el.dataset.iconDone === "1") continue;
        const node = mfIconNode(el.dataset.icon, el.dataset.iconSize ? Number(el.dataset.iconSize) : 20);
        if (!node) continue;
        el.textContent = "";
        el.appendChild(node);
        el.dataset.iconDone = "1";
    }
}
document.addEventListener("DOMContentLoaded", () => mfIcons());
