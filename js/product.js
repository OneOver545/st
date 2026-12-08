/* Карточка товара: сборка из данных, количество и состояния. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  document.addEventListener("DOMContentLoaded", function () {
    const root = document.querySelector("[data-product-root]");
    if (!root) return;

    const loading = document.querySelector("[data-product-loading]");
    const content = document.querySelector("[data-product-content]");
    const error = document.querySelector("[data-product-error]");
    const crumb = document.querySelector("[data-product-crumb]");
    const fallbackTitle = document.querySelector("[data-product-fallback-title]");
    const relatedWrap = document.querySelector("[data-related-wrap]");
    const relatedGrid = document.querySelector("[data-related-grid]");

    const id = H.getParam("id");
    const product = id ? H.getProduct(id) : null;

    window.setTimeout(function () {
      if (loading) loading.hidden = true;

      if (!product) {
        if (error) error.hidden = false;
        if (crumb) crumb.textContent = "Товар не найден";
        if (fallbackTitle) fallbackTitle.textContent = "Товар не найден";
        document.title = "Товар не найден, Shau Trade (демо)";
        return;
      }

      if (fallbackTitle) fallbackTitle.remove();

      const category = H.getCategory(product.category);
      const stock = H.stockInfo(product.stock);
      const categoryName = category ? category.name : "Каталог";

      if (crumb) crumb.textContent = product.name;
      document.title = product.name + ", Shau Trade (демо)";

      const specs = Object.keys(product.specs || {}).map(function (key) {
        return "<tr><th scope=\"row\">" + H.escapeHtml(key) + "</th><td>" + H.escapeHtml(product.specs[key]) + "</td></tr>";
      }).join("");

      content.innerHTML =
        '<div class="product-layout">' +
          '<div class="product-media">' +
            H.productMedia(product, { size: "lg" }) +
          '</div>' +
          '<div class="product-info">' +
            '<p class="product-meta"><a class="text-link" href="catalog.html?category=' + encodeURIComponent(product.category) + '">' + H.escapeHtml(categoryName) + '</a> · ' + H.escapeHtml(product.brand) + '</p>' +
            '<h1 class="product-title">' + H.escapeHtml(product.name) + '</h1>' +
            '<div class="product-stock"><span class="stock stock--' + stock.tone + '">' + stock.label + '</span> <span class="product-meta">Артикул: <span data-sku-value>' + H.escapeHtml(product.sku) + '</span></span></div>' +
            '<p class="lead">' + H.escapeHtml(product.description) + '</p>' +
            '<div class="product-price-row">' +
              '<p class="product-price">' + H.formatPrice(product.price) + '</p>' +
              '<span class="product-price__unit">за ' + H.escapeHtml(product.packaging) + ', ' + H.escapeHtml(product.volume) + '</span>' +
              '<button class="copy-btn" type="button" data-copy-sku="' + H.escapeHtml(product.sku) + '" aria-label="Скопировать артикул ' + H.escapeHtml(product.sku) + '">' + H.icon("copy") + '<span>Скопировать артикул</span></button>' +
            '</div>' +
            '<dl class="product-facts">' +
              '<div><dt>Фасовка</dt><dd>' + H.escapeHtml(product.volume) + '</dd></div>' +
              '<div><dt>Упаковка</dt><dd>' + H.escapeHtml(product.packaging) + '</dd></div>' +
              '<div><dt>Кратность</dt><dd>' + product.multiple + ' ' + H.plural(product.multiple, ["штука", "штуки", "штук"]) + '</dd></div>' +
              '<div><dt>Минимум</dt><dd>' + product.minOrder + ' ' + H.plural(product.minOrder, ["упаковка", "упаковки", "упаковок"]) + '</dd></div>' +
            '</dl>' +
            '<form class="add-form" data-add-form>' +
              '<div class="add-form__controls">' +
                '<div class="qty">' +
                  '<button type="button" data-qty-step="-1" aria-label="Уменьшить количество">' + H.icon("minus") + '</button>' +
                  '<label class="visually-hidden" for="product-qty">Количество упаковок</label>' +
                  '<input id="product-qty" type="number" inputmode="numeric" min="1" step="1" value="1" data-qty-input>' +
                  '<button type="button" data-qty-step="1" aria-label="Увеличить количество">' + H.icon("plus") + '</button>' +
                '</div>' +
                '<button class="btn btn--primary btn--large" type="submit">Добавить в заявку</button>' +
              '</div>' +
              '<p class="add-form__hint">Кратно ' + product.multiple + ' ' + H.plural(product.multiple, ["штуке", "штукам", "штукам"]) + ', минимум ' + product.minOrder + ' ' + H.plural(product.minOrder, ["упаковка", "упаковки", "упаковок"]) + '. Менеджер сверит перед счётом.</p>' +
              '<p class="add-form__sum" data-live-sum aria-live="polite"></p>' +
            '</form>' +
            '<div class="product-actions">' +
              '<a class="btn btn--ghost" href="cart.html">Перейти к заявке</a>' +
              '<a class="btn btn--ghost" href="tel:+77142000000">' + H.icon("phone") + ' Позвонить</a>' +
            '</div>' +
            '<p class="form-note">Цена по прайсу. Наличие и итог подтвердит менеджер. Онлайн-оплаты нет.</p>' +
          '</div>' +
        '</div>' +
        '<div class="buy-bar" data-buy-bar>' +
          '<div class="buy-bar__sum"><span>Сумма</span><strong data-buy-bar-sum>' + H.formatPrice(product.price) + '</strong></div>' +
          '<button class="btn btn--accent" type="button" data-buy-bar-add>Добавить в заявку</button>' +
        '</div>' +
        '<div class="product-details">' +
          '<section aria-labelledby="specs-title">' +
            '<p class="kicker">Паспорт позиции</p>' +
            '<h2 id="specs-title">Характеристики</h2>' +
            '<table class="specs-table">' +
              '<caption class="visually-hidden">Характеристики товара ' + H.escapeHtml(product.name) + '</caption>' +
              '<tbody>' + specs + '</tbody>' +
            '</table>' +
          '</section>' +
          '<aside class="documents-panel" aria-labelledby="docs-title">' +
            '<h2 id="docs-title">Документы и условия</h2>' +
            '<ul>' +
              '<li>Сертификаты спросить у менеджера.</li>' +
              '<li>Самовывоз или доставка по Костанаю.</li>' +
              '<li>Счёт, касса или договор.</li>' +
            '</ul>' +
            '<p class="form-note">Файлов пока нет. Сертификаты и документы запросите у менеджера.</p>' +
            '<a class="text-link" href="delivery.html">Условия доставки и оплаты</a>' +
          '</aside>' +
        '</div>';

      if (content) content.hidden = false;
      document.body.classList.add("has-buy-bar");

      initQty(content);
      initAddForm(content, product);
      initLiveSum(content, product);
      initCopySku(content, product);

      renderRelated(product);
      /* Динамическая ссылка на заявку тоже должна нести корзину. */
      if (H.updateCartBadges) H.updateCartBadges();
    }, 260);

    function initQty(scope) {
      const input = scope.querySelector("[data-qty-input]");
      if (!input) return;
      scope.querySelectorAll("[data-qty-step]").forEach(function (button) {
        button.addEventListener("click", function () {
          const step = Number(button.getAttribute("data-qty-step")) || 0;
          const next = Math.max(1, (Math.floor(Number(input.value)) || 1) + step);
          input.value = next;
        });
      });
      input.addEventListener("change", function () {
        input.value = Math.max(1, Math.floor(Number(input.value)) || 1);
      });
    }

    function initAddForm(scope, item) {
      const form = scope.querySelector("[data-add-form]");
      if (!form) return;
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const input = form.querySelector("[data-qty-input]");
        const qty = Math.max(1, Math.floor(Number(input ? input.value : 1)) || 1);
        const button = form.querySelector('button[type="submit"]');
        if (H.addToCart(item.id, qty) && button) {
          const label = button.textContent;
          button.textContent = "Добавлено: " + qty + " шт";
          window.setTimeout(function () {
            button.textContent = label;
          }, 1600);
        }
      });
    }

    function initLiveSum(scope, item) {
      const input = scope.querySelector("[data-qty-input]");
      const sum = scope.querySelector("[data-live-sum]");
      const barSum = scope.querySelector("[data-buy-bar-sum]");

      function paint() {
        const qty = Math.max(1, Math.floor(Number(input ? input.value : 1)) || 1);
        const total = item.price * qty;
        if (sum) {
          sum.textContent = "Сумма за " + qty + " " + H.plural(qty, ["упаковку", "упаковки", "упаковок"]) + ": " + H.formatPrice(total);
        }
        if (barSum) barSum.textContent = H.formatPrice(total);
      }

      if (input) {
        input.addEventListener("input", paint);
        input.addEventListener("change", paint);
      }
      scope.querySelectorAll("[data-qty-step]").forEach(function (button) {
        button.addEventListener("click", paint);
      });
      paint();

      const barAdd = scope.querySelector("[data-buy-bar-add]");
      const form = scope.querySelector("[data-add-form]");
      if (barAdd && form) {
        barAdd.addEventListener("click", function () {
          if (form.requestSubmit) {
            form.requestSubmit();
          } else {
            form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
          }
        });
      }
    }

    function legacyCopy(text) {
      return new Promise(function (resolve, reject) {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (error) {
          ok = false;
        }
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      });
    }

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(function () {
          return legacyCopy(text);
        });
      }
      return legacyCopy(text);
    }

    function initCopySku(scope, item) {
      const button = scope.querySelector("[data-copy-sku]");
      if (!button) return;
      button.addEventListener("click", function () {
        copyText(item.sku).then(function () {
          H.showToast("Артикул " + item.sku + " скопирован");
          const label = button.querySelector("span");
          if (!label) return;
          const previous = label.textContent;
          label.textContent = "Скопировано";
          window.setTimeout(function () {
            label.textContent = previous;
          }, 1600);
        }).catch(function () {
          H.showToast("Не вышло скопировать. Артикул: " + item.sku);
        });
      });
    }

    function renderRelated(item) {
      if (!relatedWrap || !relatedGrid) return;
      const related = (H.products || []).filter(function (candidate) {
        return candidate.id !== item.id && candidate.category === item.category;
      });
      (H.products || []).forEach(function (candidate) {
        if (related.length >= 4) return;
        if (candidate.id !== item.id && candidate.popular && related.indexOf(candidate) === -1) {
          related.push(candidate);
        }
      });
      if (!related.length) return;
      relatedGrid.innerHTML = related.slice(0, 4).map(H.productCard).join("");
      relatedWrap.hidden = false;
    }
  });
})();
