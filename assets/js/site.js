/* Софтмонтаж — общие шапка/подвал и мелкие функции.
   Меню и контакты правятся здесь, в одном месте, для всех страниц. */
(function () {
  const PHONE = "+7 708 755 3877";
  const PHONE_HREF = "tel:+77087553877";
  const EMAIL = "info@softmontazh.kz";
  const WA = "https://wa.me/77779000305?text=" + encodeURIComponent("Здравствуйте! Хочу обсудить объект.");
  const TG = "https://t.me/softmontazh";
  const TT = "https://www.tiktok.com/@softmontazh";
  const ESEMER = "https://esemer.kz";

  // На сервере — пути от корня (чтобы шапка работала и на странице 404 по любому адресу), локально (file://) — относительные
  const B = location.protocol === "file:" ? "" : "/";

  const NAV = [
    ["index.html", "Главная"],
    ["services.html", "Услуги"],
    ["catalog/", "Каталог"],
    ["certificates.html", "Сертификаты"],
    ["contact.html", "Контакты"],
  ];

  const ICON = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m21 3-11 10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 9 5 3-5 3z"/></svg>',
  };

  let here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!here.includes(".")) here += ".html"; // адреса без .html: /services → services.html
  if (/^\/catalog(\/|$)/.test(location.pathname)) here = "catalog/"; // каталог и карточки товаров
  if (/^\/kp(\/|$)/.test(location.pathname)) here = "-"; // конструктор КП — без подсветки пункта меню
  const navLinks = (cls) => NAV.map(([href, label]) =>
    `<a class="${cls}${href === here ? " is-active" : ""}" href="${B}${href}"${href === here ? ' aria-current="page"' : ""}>${label}</a>`).join("");

  const header = `
  <div class="container site-header__row">
    <a class="site-header__logo" href="${B}index.html" aria-label="Софтмонтаж — на главную">
      <img src="${B}brand/logo/softmontazh-logo-ru-tight.svg" alt="Софтмонтаж" width="193" height="44">
    </a>
    <nav class="nav" aria-label="Основное меню">${navLinks("")}</nav>
    <a class="site-header__phone" href="${PHONE_HREF}">${PHONE}</a>
    <a class="fav-link" href="${B}catalog/favorites/" aria-label="Избранное" data-fav-link hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9z"/></svg><b data-fav-count>0</b></a>
    <a class="cart-link" href="${B}catalog/cart/" aria-label="Корзина" data-cart-link hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 12h11.2l2.2-8.5H6.2"/></svg><b data-cart-count>0</b></a>
    <a class="btn btn--accent btn--sm" href="${WA}" target="_blank" rel="noopener">Оставить заявку</a>
    <button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="mobile-menu"><span></span></button>
  </div>
  <div class="mobile-menu" id="mobile-menu">
    ${navLinks("mm-link")}
    <a class="mm-link" href="${PHONE_HREF}">${PHONE}</a>
    <a class="btn btn--accent" href="${WA}" target="_blank" rel="noopener">${ICON.chat} Написать в WhatsApp</a>
    <a class="btn btn--outline" href="${TG}" target="_blank" rel="noopener">${ICON.send} Telegram-канал</a>
  </div>`;

  const footer = `
  <div class="container">
    <div class="site-footer__grid">
      <div>
        <img src="${B}brand/logo/softmontazh-logo-ru-tight-dark.svg" alt="Софтмонтаж" width="202" height="46">
        <p>Проектирование, монтаж и обслуживание слаботочных систем в Караганде и области.</p>
        <div class="socials">
          <a href="${WA}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.chat}</a>
          <a href="${TG}" target="_blank" rel="noopener" aria-label="Telegram-канал">${ICON.send}</a>
          <a href="${TT}" target="_blank" rel="noopener" aria-label="TikTok">${ICON.play}</a>
        </div>
      </div>
      <div>
        <h4>Разделы</h4>
        <ul>${NAV.map(([h, l]) => `<li><a href="${B}${h}">${l}</a></li>`).join("")}
          <li><a href="${ESEMER}" target="_blank" rel="noopener">Платформа Esemer</a></li></ul>
      </div>
      <div>
        <h4>Контакты</h4>
        <ul>
          <li><a href="${PHONE_HREF}">${PHONE}</a></li>
          <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li>Караганда, Казахстан</li>
        </ul>
      </div>
    </div>
    <div class="site-footer__bottom">
      <span>© ${new Date().getFullYear()} ТОО «Софтмонтаж». БИН 250640009719</span>
      <span>Гарантия на выполненные работы · <a href="/catalog/login/" rel="nofollow" style="color:inherit;opacity:.6">Вход для сотрудников</a></span>
    </div>
  </div>`;

  // --- корзина (в браузере посетителя): { slug: количество } ---
  window.SMCart = {
    get() { try { return JSON.parse(localStorage.getItem("sm_cart") || "{}") || {}; } catch (e) { return {}; } },
    set(c) { try { localStorage.setItem("sm_cart", JSON.stringify(c)); } catch (e) { /* нет хранилища */ } this.paint(); },
    add(slug, n = 1) { const c = this.get(); c[slug] = Math.max((c[slug] || 0) + n, 0); if (!c[slug]) delete c[slug]; this.set(c); return c[slug] || 0; },
    qty(slug, n) { const c = this.get(); if (n > 0) c[slug] = n; else delete c[slug]; this.set(c); },
    count() { return Object.keys(this.get()).length; },
    paint() {
      const n = this.count();
      document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = !n; });
      document.querySelectorAll("[data-cart-link]").forEach((el) => { el.hidden = !n && !/\/catalog/.test(location.pathname); });
    },
  };
  window.addEventListener("storage", (e) => { if (e.key === "sm_cart") window.SMCart.paint(); });

  // --- избранное (звёздочка): [slug, …], новые сверху. У вошедшего клиента ещё и в профиле (см. tgapp.js) ---
  window.SMFav = {
    get() { try { const a = JSON.parse(localStorage.getItem("sm_fav") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    set(a) { try { localStorage.setItem("sm_fav", JSON.stringify(a.slice(0, 300))); } catch (e) { /* нет хранилища */ } this.paint(); },
    has(slug) { return this.get().includes(slug); },
    toggle(slug) { const a = this.get().filter((s) => s !== slug); const on = a.length === this.get().length; if (on) a.unshift(slug); this.set(a); return on; },
    count() { return this.get().length; },
    paint() {
      const n = this.count();
      document.querySelectorAll("[data-fav-count]").forEach((el) => { el.textContent = n; el.hidden = !n; });
      document.querySelectorAll("[data-fav-link]").forEach((el) => { el.hidden = !n; });
      document.querySelectorAll("[data-fav]").forEach((el) => {
        const on = this.has(el.dataset.fav);
        el.classList.toggle("is-on", on); el.setAttribute("aria-pressed", on);
        el.title = on ? "Убрать из избранного" : "В избранное";
        const l = el.querySelector("[data-fav-label]"); if (l) l.textContent = on ? "В избранном" : "В избранное";
      });
    },
  };
  window.addEventListener("storage", (e) => { if (e.key === "sm_fav") window.SMFav.paint(); });
  // клик по любой звёздочке на странице
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const on = window.SMFav.toggle(b.dataset.fav);
    toast(on ? "Добавлено в избранное" : "Убрано из избранного", on ? "/catalog/favorites/" : "");
  });

  // --- «Поделиться»: на телефоне — системное меню, на компьютере — ссылка / WhatsApp / Telegram ---
  let toastT;
  function toast(text, href) {
    let t = document.getElementById("sm-toast");
    if (!t) { t = document.createElement("div"); t.id = "sm-toast"; t.className = "sm-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = href ? `${text} · <a href="${href}">Открыть</a>` : text;
    t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2600);
  }
  window.SMToast = toast;
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* старый браузер */ }
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* */ } ta.remove(); return ok;
  }
  function closeShare() { const m = document.getElementById("sm-share"); if (m) m.remove(); }
  window.SMShare = async (url, title, anchor) => {
    url = new URL(url, location.origin).href;
    const touch = matchMedia("(pointer: coarse)").matches;
    if (navigator.share && touch) { try { await navigator.share({ title, url }); } catch (e) { /* отменили */ } return; }
    closeShare();
    const enc = encodeURIComponent, msg = `${title}\n${url}`;
    const m = document.createElement("div"); m.id = "sm-share"; m.className = "sm-share";
    m.innerHTML = `<button type="button" data-copy>🔗 Скопировать ссылку</button>
      <a href="https://wa.me/?text=${enc(msg)}" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://t.me/share/url?url=${enc(url)}&text=${enc(title)}" target="_blank" rel="noopener">Telegram</a>`;
    document.body.appendChild(m);
    const r = (anchor || document.body).getBoundingClientRect();
    m.style.top = Math.min(r.bottom + scrollY + 6, scrollY + innerHeight - m.offsetHeight - 8) + "px";
    m.style.left = Math.max(8, Math.min(r.right + scrollX - m.offsetWidth, scrollX + innerWidth - m.offsetWidth - 8)) + "px";
    m.querySelector("[data-copy]").onclick = async () => { closeShare(); toast(await copy(url) ? "Ссылка скопирована" : url); };
    m.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeShare));
    setTimeout(() => document.addEventListener("click", function off(e) { if (!e.target.closest("#sm-share")) { closeShare(); document.removeEventListener("click", off); } }), 0);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-share]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    window.SMShare(b.dataset.share, b.dataset.title || document.title, b);
  });

  const h = document.getElementById("site-header");
  if (h) { h.className = "site-header"; h.innerHTML = header; window.SMCart.paint(); window.SMFav.paint(); }
  const f = document.getElementById("site-footer");
  if (f) { f.className = "site-footer"; f.innerHTML = footer; }

  // ссылки-заглушки на странице (data-link="wa|tg|phone|esemer")
  const MAP = { wa: WA, tg: TG, tt: TT, phone: PHONE_HREF, mail: "mailto:" + EMAIL, esemer: ESEMER };
  document.querySelectorAll("[data-link]").forEach((a) => {
    const v = MAP[a.dataset.link]; if (v) a.href = v;
    if (/^https?:/.test(v)) { a.target = "_blank"; a.rel = "noopener"; }
  });
  document.querySelectorAll("[data-icon]").forEach((el) => { el.insertAdjacentHTML("afterbegin", ICON[el.dataset.icon] || ""); });

  // контакты менеджера из админки каталога (Настройки каталога → «Менеджер»): телефон и WhatsApp во всех ссылках.
  // Последние контакты запоминаются в браузере и ставятся сразу, чтобы старый номер не мелькал.
  let cur = { phone: PHONE, tel: PHONE_HREF, wa: WA.split("?")[0] };
  window.SM = Object.assign({ show_phone: true }, cur);
  function applyContacts(c) {
    if (!c || !c.wa) return;
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      if (c.show_phone === false || !c.tel) {
        const li = a.closest("li");
        (li && li.querySelectorAll("a").length === 1 ? li : a).style.display = "none";
        return;
      }
      if (a.getAttribute("href") !== cur.tel) return;
      a.href = c.tel;
      a.childNodes.forEach((n) => { if (n.nodeType === 3 && n.nodeValue.includes(cur.phone)) n.nodeValue = n.nodeValue.replace(cur.phone, c.phone); });
    });
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => { a.href = a.href.replace(/^https:\/\/wa\.me\/\d+/, c.wa); });
    cur = { phone: c.phone || cur.phone, tel: c.tel || cur.tel, wa: c.wa };
    window.SM = Object.assign({}, c);
  }
  if (location.protocol !== "file:") {
    try { applyContacts(JSON.parse(localStorage.getItem("sm_contacts") || "null")); } catch (e) { /* нет хранилища */ }
    fetch("/api/site/contacts").then((r) => (r.ok ? r.json() : null)).then((c) => {
      if (!c) return;
      applyContacts(c);
      try { localStorage.setItem("sm_contacts", JSON.stringify(c)); } catch (e) { /* нет хранилища */ }
    }).catch(() => {});
  }

  // мобильное меню
  const burger = document.querySelector(".burger");
  const mm = document.getElementById("mobile-menu");
  if (burger && mm) {
    burger.addEventListener("click", () => {
      const open = mm.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
  }

  // уведомление
  window.smToast = function (text) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = text; t.classList.add("is-show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("is-show"), 2200);
  };
  document.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", () => {
      const src = document.getElementById(b.dataset.copy);
      const text = src ? src.innerText.trim() : b.dataset.copy;
      navigator.clipboard.writeText(text).then(() => smToast(b.dataset.done || "Скопировано"));
    });
  });

  // просмотр сертификатов
  const certs = [...document.querySelectorAll(".cert")];
  if (certs.length) {
    const lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button class="lb-close" aria-label="Закрыть">×</button><button class="lb-prev" aria-label="Предыдущий">‹</button><button class="lb-next" aria-label="Следующий">›</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    let i = 0;
    const show = (k) => {
      i = (k + certs.length) % certs.length;
      const c = certs[i];
      lb.querySelector("img").src = c.dataset.full;
      lb.querySelector("img").alt = c.querySelector("b").textContent;
      lb.querySelector("figcaption").textContent = c.querySelector("b").textContent + " — " + c.querySelector("span").textContent;
      lb.classList.add("is-open");
    };
    const close = () => lb.classList.remove("is-open");
    certs.forEach((c, k) => c.addEventListener("click", () => show(k)));
    lb.querySelector(".lb-close").onclick = close;
    lb.querySelector(".lb-prev").onclick = () => show(i - 1);
    lb.querySelector(".lb-next").onclick = () => show(i + 1);
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1);
    });
  }
  // карточка фирмы Esemer: если виджет отрисовался — прячем запасной блок
  document.querySelectorAll(".esemer-slot").forEach((slot) => {
    const card = slot.querySelector("[data-esemer-firm]");
    if (!card) return;
    const ready = () => card.offsetHeight > 40; // виджет рисует карточку внутри (Shadow DOM) — у пустого блока высота 0
    let n = 0;
    const t = setInterval(() => {
      if (ready()) { slot.classList.add("has-card"); clearInterval(t); }
      else if (++n > 60) clearInterval(t); // ждём до 15 секунд
    }, 250);
  });
})();
