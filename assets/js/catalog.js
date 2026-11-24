/* Софтмонтаж — каталог оборудования. Данные с сервера: /api/catalog/products, меню — window.CATALOG_MENU */
(() => {
  const MENU = window.CATALOG_MENU || [];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (p) => p.toLocaleString("ru-RU").replace(/[\s,]/g, " ") + " ₸";
  const NOIMG = '<img class="noimg" src="/brand/favicon/softmontazh-favicon.svg" alt="">';
  const plural = (n, f) => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2]; };

  const url = new URLSearchParams(location.search);
  const st = {
    brand: url.get("brand") || "", cat: url.get("cat") || "", q: url.get("q") || "",
    instock: url.get("instock") === "1", sort: url.get("sort") || "pop", page: 1,
  };
  $("q").value = st.q; $("instock").checked = st.instock; $("sort").value = st.sort;

  // --- дерево: бренды › разделы › подразделы (id узла: "b:<бренд>", "n<id Barlau>", "c<раздел>") ---
  const ROOT = MENU.map((b) => ({ id: "b:" + b.slug, name: b.name, count: b.count, children: b.children, brand: b.slug }));
  const total = MENU.reduce((a, b) => a + b.count, 0);
  const parentOf = new Map(), brandOfId = new Map(), byId = new Map();
  (function index(list, parent, brand) {
    list.forEach((it) => {
      byId.set(it.id, it); parentOf.set(it.id, parent); brandOfId.set(it.id, brand || it.brand);
      index(it.children || [], it, brand || it.brand);
    });
  })(ROOT, null, null);

  // выбранный узел из адреса
  st.sel = st.brand ? "b:" + st.brand : "";
  if (url.get("node")) st.sel = "n" + url.get("node");
  else if (url.get("cat")) st.sel = "c" + url.get("cat");
  if (st.sel && !byId.has(st.sel)) st.sel = st.brand ? "b:" + st.brand : "";
  const open = new Set();
  const openPathTo = (id) => { let it = byId.get(id); while (it) { open.add(it.id); it = parentOf.get(it.id); } };
  openPathTo(st.sel);

  function setSel(id) {
    st.sel = id;
    st.brand = id ? brandOfId.get(id) : "";
    st.node = id && id[0] === "n" ? id.slice(1) : "";
    st.cat = id && id[0] === "c" ? id.slice(1) : "";
  }
  setSel(st.sel);

  function treeHtml(list, depth) {
    return list.map((it) => {
      const kids = it.children && it.children.length;
      const isOpen = open.has(it.id), on = st.sel === it.id;
      return `<div class="tr${on ? " is-on" : ""}${isOpen ? " is-open" : ""}" style="--d:${depth}">
        <div class="tr-row">${kids ? `<button class="tr-tog" data-tog="${esc(it.id)}" aria-label="${isOpen ? "Свернуть" : "Развернуть"}" aria-expanded="${isOpen}"></button>` : `<span class="tr-dot"></span>`}
          <button class="tr-name" data-sel="${esc(it.id)}">${esc(it.name)} <small>${it.count}</small></button></div>
        ${kids && isOpen ? `<div class="tr-kids">${treeHtml(it.children, depth + 1)}</div>` : ""}
      </div>`;
    }).join("");
  }

  function renderMenu() {
    const all = `<div class="tr${!st.sel ? " is-on" : ""}" style="--d:0"><div class="tr-row"><span class="tr-dot"></span><button class="tr-name" data-sel="">Все товары <small>${total}</small></button></div></div>`;
    $("tree").innerHTML = all + treeHtml(ROOT, 0);
    $("mtree").innerHTML = all + treeHtml(ROOT, 0);
    const cur = byId.get(st.sel);
    $("bbtnLabel").textContent = cur ? cur.name : "Каталог";
    // лента на телефоне: «назад» + подразделы текущего узла (или соседи, если глубже некуда)
    let chips = "";
    if (cur) {
      const par = parentOf.get(cur.id);
      const list = cur.children && cur.children.length ? cur.children : (par ? par.children : ROOT);
      chips = `<button class="cchip cchip--back" data-sel="${par ? esc(par.id) : ""}">‹ ${esc(par ? par.name : "Все")}</button>` +
        list.map((c) => `<button class="cchip cchip--cat${c.id === st.sel ? " is-on" : ""}" data-sel="${esc(c.id)}">${esc(c.name)}</button>`).join("");
    } else {
      chips = ROOT.map((c) => `<button class="cchip cchip--cat" data-sel="${esc(c.id)}">${esc(c.name)}</button>`).join("");
    }
    $("subCats").innerHTML = chips;
    const on = $("subCats").querySelector(".is-on");
    if (on) on.scrollIntoView({ block: "nearest", inline: "center" }); else $("subCats").scrollLeft = 0;
  }

  // --- товары ---
  const stockHtml = (p) => p.stock > 0
    ? `<span class="stock is-in">В наличии${p.stock_label && p.stock_label[0] === ">" ? " " + esc(p.stock_label) : ""}</span>`
    : `<span class="stock">Под заказ</span>`;
  const staffLine = (p) => {
    const x = p.staff; if (!x) return "";
    const parts = [];
    if (window.CATALOG_ROLE === "owner") parts.push(x.purchase ? `закуп ${money(x.purchase)}` : "закуп —");
    parts.push(x.floor ? `пол ${money(x.floor)}` : "пол —");
    if (x.room_pct != null) parts.push(`уступить до ${x.room_pct}%`);
    return `<div class="pcard__staff" title="Видят только сотрудники">${parts.join(" · ")}</div>`;
  };
  const cartCtl = (slug) => {
    const q = (window.SMCart && window.SMCart.get()[slug]) || 0;
    return q
      ? `<span class="qty" data-cart="${esc(slug)}"><button type="button" data-d="-1">−</button><input type="number" min="0" value="${q}"><button type="button" data-d="1">+</button></span>`
      : `<button type="button" class="btn btn--outline btn--sm addcart" data-cart="${esc(slug)}" data-add>В корзину</button>`;
  };
  const STAR = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linejoin="round"><path d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9z"/></svg>';
  const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  window.SM_ICONS = { STAR, SHARE };
  const acts = (p) => {
    const on = window.SMFav && window.SMFav.has(p.slug);
    return `<div class="pcard__acts">
      <button type="button" class="ibtn ibtn--fav${on ? " is-on" : ""}" data-fav="${esc(p.slug)}" aria-pressed="${!!on}" title="${on ? "Убрать из избранного" : "В избранное"}">${STAR}</button>
      <button type="button" class="ibtn" data-share="/catalog/${esc(p.slug)}/" data-title="${esc(p.brand + " " + p.model)}" title="Поделиться">${SHARE}</button></div>`;
  };
  const card = (p) => `
    <article class="pcard">${acts(p)}
      <a class="pcard__link" href="/catalog/${esc(p.slug)}/">
        <div class="pcard__img">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.brand + " " + p.model)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='${NOIMG.replace(/"/g, "&quot;")}'">` : NOIMG}</div>
        <div class="pcard__brand">${esc(p.brand)}</div>
        <div class="pcard__model">${esc(p.model)}</div>
        <div class="pcard__type">${esc(p.type)}</div>
      </a>
      ${staffLine(p)}
      <div class="pcard__foot">${p.price > 0 ? `<div class="pcard__price">${money(p.price)}</div>` : `<div class="pcard__price is-req">Цена по запросу</div>`}${stockHtml(p)}</div>
      <div class="pcard__cart" data-slot="${esc(p.slug)}">${cartCtl(p.slug)}</div>
    </article>`;

  let req = 0;
  async function load(append) {
    const my = ++req;
    const qs = new URLSearchParams();
    if (st.brand) qs.set("brand", st.brand);
    if (st.node) qs.set("node", st.node);
    else if (st.brand && st.cat) qs.set("cat", st.cat);
    if (st.q) qs.set("q", st.q);
    if (st.instock) qs.set("instock", "1");
    if (st.sort !== "pop") qs.set("sort", st.sort);
    history.replaceState(null, "", location.pathname + (qs.toString() ? "?" + qs : ""));
    qs.set("page", st.page);
    $("grid").classList.add("is-loading");
    try {
      const r = await fetch("/api/catalog/products?" + qs, { credentials: "same-origin" });
      const d = await r.json();
      if (my !== req) return;
      $("count").textContent = `${d.total.toLocaleString("ru-RU")} ${plural(d.total, ["товар", "товара", "товаров"])}`;
      const html = d.items.map(card).join("");
      if (append) $("grid").insertAdjacentHTML("beforeend", html);
      else $("grid").innerHTML = html || `<div class="cat-empty">Ничего не нашли. Напишите нам — подберём аналог или привезём под заказ.<br><br><a class="btn btn--accent btn--sm" href="${(window.SM && window.SM.wa) || "https://wa.me/77779000305"}" target="_blank" rel="noopener">Написать в WhatsApp</a></div>`;
      $("more").hidden = d.page >= d.pages;
    } catch (e) {
      if (my === req) $("grid").innerHTML = `<div class="cat-empty">Каталог временно не загрузился. Обновите страницу или напишите нам в WhatsApp.</div>`;
    } finally {
      if (my === req) $("grid").classList.remove("is-loading");
    }
  }
  const reload = () => { st.page = 1; renderMenu(); load(false); };

  // --- события ---
  function toggleBrands(open) {
    $("bmenu").hidden = !open; $("bbtn").setAttribute("aria-expanded", open); $("bbtn").classList.toggle("is-open", open);
  }
  const pick = (e) => {
    const tog = e.target.closest("[data-tog]");
    if (tog) { const id = tog.dataset.tog; open.has(id) ? open.delete(id) : open.add(id); renderMenu(); return; }
    const sel = e.target.closest("[data-sel]");
    if (!sel) return;
    const id = sel.dataset.sel;
    setSel(id); if (id) { openPathTo(id); open.add(id); }
    const inPanel = !!e.target.closest("#bmenu");
    const it = byId.get(id);
    if (!inPanel || !(it && it.children && it.children.length)) toggleBrands(false);
    reload();
    if (window.innerWidth > 960) window.scrollTo({ top: Math.min(scrollY, $("grid").getBoundingClientRect().top + scrollY - 160), behavior: "smooth" });
  };
  ["tree", "sub"].forEach((id) => $(id).addEventListener("click", pick));
  $("bbtn").addEventListener("click", (e) => { e.stopPropagation(); toggleBrands($("bmenu").hidden); });
  document.addEventListener("click", (e) => { if (!e.composedPath().some((el) => el.id === "bmenu" || el.id === "bbtn")) toggleBrands(false); });
  let t; $("q").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value.trim(); if (st.q) setSel(""); reload(); }, 300); });
  $("instock").addEventListener("change", (e) => { st.instock = e.target.checked; reload(); });
  $("sort").addEventListener("change", (e) => { st.sort = e.target.value; reload(); });
  $("more").addEventListener("click", () => { st.page += 1; load(true); });

  // корзина в карточках
  const repaintSlot = (slug) => document.querySelectorAll(`[data-slot="${CSS.escape(slug)}"]`).forEach((el) => { el.innerHTML = cartCtl(slug); });
  $("grid").addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]"), d = e.target.closest("[data-d]");
    if (add) { window.SMCart.add(add.dataset.cart, 1); repaintSlot(add.dataset.cart); }
    else if (d) { const slug = d.closest("[data-cart]").dataset.cart; window.SMCart.add(slug, +d.dataset.d); repaintSlot(slug); }
  });
  $("grid").addEventListener("change", (e) => {
    const box = e.target.closest(".qty[data-cart]"); if (!box) return;
    window.SMCart.qty(box.dataset.cart, Math.max(parseInt(e.target.value, 10) || 0, 0)); repaintSlot(box.dataset.cart);
  });

  reload();
})();
