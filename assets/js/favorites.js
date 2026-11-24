/* Софтмонтаж — «Избранное» и присланная подборка (?s=slug1,slug2). Данные товаров — /api/cart/items */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (p) => p.toLocaleString("ru-RU").replace(/[\s,]/g, " ") + " ₸";
  const NOIMG = '<img class="noimg" src="/brand/favicon/softmontazh-favicon.svg" alt="">';
  const STAR = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linejoin="round"><path d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9z"/></svg>';
  const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  const plural = (n, f) => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2]; };
  const F = window.SMFav, C = window.SMCart;
  const shared = Array.isArray(window.FAV_SHARED) ? window.FAV_SHARED : null;
  let items = [];

  const slugs = () => (shared || F.get());
  const cartBtn = (slug) => (C.get()[slug]
    ? `<a class="btn btn--outline btn--sm addcart is-in" href="/catalog/cart/">В корзине ✓</a>`
    : `<button type="button" class="btn btn--outline btn--sm addcart" data-add="${esc(slug)}">В корзину</button>`);
  const card = (p) => {
    const on = F.has(p.slug);
    return `<article class="pcard">
      <div class="pcard__acts">
        <button type="button" class="ibtn ibtn--fav${on ? " is-on" : ""}" data-fav="${esc(p.slug)}" aria-pressed="${on}">${STAR}</button>
        <button type="button" class="ibtn" data-share="/catalog/${esc(p.slug)}/" data-title="${esc(p.brand + " " + p.model)}" title="Поделиться">${SHARE}</button></div>
      <a class="pcard__link" href="/catalog/${esc(p.slug)}/">
        <div class="pcard__img">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='${NOIMG.replace(/"/g, "&quot;")}'">` : NOIMG}</div>
        <div class="pcard__brand">${esc(p.brand)}</div>
        <div class="pcard__model">${esc(p.model)}</div>
        <div class="pcard__type">${esc(p.type)}</div>
      </a>
      <div class="pcard__foot">${p.price > 0 ? `<div class="pcard__price">${money(p.price)}</div>` : `<div class="pcard__price is-req">Цена по запросу</div>`}${p.stock > 0 ? '<span class="stock is-in">В наличии</span>' : '<span class="stock">Под заказ</span>'}</div>
      <div class="pcard__cart">${cartBtn(p.slug)}</div>
    </article>`;
  };

  function render() {
    const order = slugs();
    const by = new Map(items.map((p) => [p.slug, p]));
    const list = order.map((s) => by.get(s)).filter(Boolean);
    $("favTools").hidden = !list.length;
    if (!shared) $("favTitle").textContent = list.length ? `Избранное — ${list.length} ${plural(list.length, ["товар", "товара", "товаров"])}` : "Избранное";
    $("favGrid").innerHTML = list.length ? list.map(card).join("")
      : `<div class="cat-empty">${shared ? "Товаров из подборки уже нет в каталоге." : "Здесь пока пусто. Отмечайте товары звёздочкой ☆ в каталоге — они соберутся здесь, и их можно разом отправить в корзину или запросить КП."}<br><br><a class="btn btn--primary btn--sm" href="/catalog/">Перейти в каталог</a></div>`;
  }

  async function load() {
    const s = slugs();
    if (!s.length) { items = []; render(); return; }
    try {
      const r = await fetch("/api/cart/items?slugs=" + encodeURIComponent(s.slice(0, 200).join(",")), { credentials: "same-origin" });
      items = (await r.json()).items || [];
    } catch (e) { items = []; }
    render();
  }

  const allToCart = () => { const c = C.get(); items.forEach((p) => { if (!c[p.slug]) c[p.slug] = 1; }); C.set(c); };
  $("favGrid").addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"); if (!a) return;
    C.add(a.dataset.add, 1); render(); window.SMToast && window.SMToast("Добавлено в корзину", "/catalog/cart/");
  });
  $("favAllCart").onclick = () => { allToCart(); render(); window.SMToast && window.SMToast("Всё добавлено в корзину", "/catalog/cart/"); };
  $("favKp").onclick = () => { allToCart(); location.href = "/catalog/cart/"; };
  $("favShare").onclick = (e) => {
    const list = slugs().filter((s) => items.some((p) => p.slug === s));
    window.SMShare(`/catalog/favorites/?s=${list.join(",")}`, `Подборка оборудования — ${list.length} поз.`, e.currentTarget);
  };
  if ($("favSave")) $("favSave").onclick = () => {
    const mine = F.get(); const add = shared.filter((s) => !mine.includes(s));
    F.set(add.concat(mine)); window.SMToast && window.SMToast(`Сохранено в избранное: ${add.length}`, "/catalog/favorites/"); render();
  };
  if ($("favClear")) $("favClear").onclick = () => { if (confirm("Очистить избранное?")) { F.set([]); load(); } };

  // звёздочку на этой странице сняли — карточка уходит (в своём избранном), в подборке — просто гаснет
  document.addEventListener("click", (e) => { if (e.target.closest("[data-fav]") && !shared) setTimeout(render, 0); else if (e.target.closest("[data-fav]")) setTimeout(() => F.paint(), 0); });
  window.addEventListener("storage", (e) => { if (e.key === "sm_fav" && !shared) load(); });
  document.addEventListener("sm-fav-sync", () => { if (!shared) load(); });
  load();
})();
