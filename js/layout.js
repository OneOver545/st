/* Общая шапка и подвал. При переносе на Next.js станут компонентами. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};
  const page = document.body.getAttribute("data-page") || "";

  const nav = [
    { id: "catalog", href: "catalog.html", label: "Каталог" },
    { id: "delivery", href: "delivery.html", label: "Доставка и оплата" },
    { id: "about", href: "about.html", label: "О компании" },
    { id: "contacts", href: "contacts.html", label: "Контакты" }
  ];

  const navMarkup = nav.map(function (item) {
    const current = page === item.id ? ' aria-current="page"' : "";
    return '<a href="' + item.href + '" data-nav="' + item.id + '"' + current + ">" + item.label + "</a>";
  }).join("");

  const mobileNavMarkup = nav.map(function (item) {
    const current = page === item.id ? ' aria-current="page"' : "";
    return '<a href="' + item.href + '"' + current + ">" + item.label + "</a>";
  }).join("");

  const headerMarkup =
    '<div class="topbar">' +
      '<div class="container topbar__inner">' +
        '<p>Оптовый склад хозтоваров и бытовой химии</p>' +
        '<p class="topbar__meta"><span data-icon="pin"></span> Костанай <span class="topbar__sep">·</span> <span data-icon="clock"></span> Вт-Вс 9:00-17:00</p>' +
      '</div>' +
    '</div>' +
    '<div class="site-header">' +
      '<div class="container site-header__inner">' +
        '<a class="wordmark" href="index.html" aria-label="Shau Trade, на главную">' +
          '<span class="wordmark__mark" aria-hidden="true">ST</span>' +
          '<span class="wordmark__name">Shau Trade</span>' +
          '<span class="wordmark__place">Костанай</span>' +
        '</a>' +
        '<nav class="main-nav" aria-label="Основная навигация">' + navMarkup + '</nav>' +
        '<div class="header-actions">' +
          '<a class="header-phone" href="tel:+77142000000"><span data-icon="phone"></span><span>+7 (7142) 00-00-00</span></a>' +
          '<a class="icon-btn header-wa" href="https://wa.me/77000000000" target="_blank" rel="noopener" aria-label="Написать в WhatsApp"><span data-icon="whatsapp"></span></a>' +
          '<a class="icon-btn cart-link" href="cart.html" data-cart-link aria-label="Открыть заявку"><span data-icon="cart"></span><span class="cart-count is-zero" data-cart-count>0</span></a>' +
          '<button class="icon-btn menu-toggle" type="button" id="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню"><span data-icon="menu"></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="mobile-menu" id="mobile-menu" hidden>' +
        '<nav class="mobile-menu__nav" aria-label="Мобильная навигация">' + mobileNavMarkup + '<a href="price.html">Прайс-лист</a></nav>' +
        '<div class="mobile-menu__actions">' +
          '<a class="btn btn--primary" href="cart.html">Открыть заявку</a>' +
          '<a class="btn btn--ghost" href="tel:+77142000000"><span data-icon="phone"></span> Позвонить</a>' +
          '<a class="btn btn--ghost" href="https://wa.me/77000000000" target="_blank" rel="noopener"><span data-icon="whatsapp"></span> WhatsApp</a>' +
        '</div>' +
      '</div>' +
    '</div>';

  const footerMarkup =
    '<div class="container footer-grid">' +
      '<div class="footer-brand">' +
        '<a class="wordmark wordmark--light" href="index.html" aria-label="Shau Trade, на главную">' +
          '<span class="wordmark__mark" aria-hidden="true">ST</span>' +
          '<span class="wordmark__name">Shau Trade</span>' +
          '<span class="wordmark__place">Костанай</span>' +
        '</a>' +
        '<p>Опт хозтоваров и бытовой химии для магазинов, офисов, КСК и клининга.</p>' +
        '<p class="footer-note">Демо. Название, цены и реквизиты условные, до загрузки из 1С.</p>' +
      '</div>' +
      '<nav class="footer-nav" aria-label="Навигация в подвале">' +
        '<p class="footer-title">Разделы</p>' +
        '<a href="catalog.html">Каталог</a>' +
        '<a href="price.html">Прайс-лист</a>' +
        '<a href="delivery.html">Доставка и оплата</a>' +
        '<a href="about.html">О компании</a>' +
        '<a href="contacts.html">Контакты</a>' +
      '</nav>' +
      '<div class="footer-contacts">' +
        '<p class="footer-title">Связаться</p>' +
        '<a href="tel:+77142000000">+7 (7142) 00-00-00</a>' +
        '<a href="https://wa.me/77000000000" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a href="mailto:info@example.kz">info@example.kz</a>' +
        '<p>Костанай, адрес склада уточняется</p>' +
        '<p>Вт-Вс 9:00-17:00</p>' +
      '</div>' +
    '</div>' +
    '<div class="container footer-bottom">' +
      '<p>© <span data-year>2026</span> Shau Trade. Демо-версия.</p>' +
      '<div class="footer-legal">' +
        '<a href="privacy.html">Политика конфиденциальности</a>' +
        '<a href="admin.html">Для сотрудников (демо)</a>' +
      '</div>' +
    '</div>';

  const header = document.getElementById("site-header");
  if (header) header.innerHTML = headerMarkup;

  const footer = document.getElementById("site-footer");
  if (footer) footer.innerHTML = footerMarkup;

  H.hydrateIcons(document);
  if (H.updateCartBadges) H.updateCartBadges();
})();
