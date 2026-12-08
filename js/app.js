/* Общая логика: корзина, заявки, форматирование, меню и уведомления. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};
  const CART_KEY = "shautrade_cart_v1";
  const ORDERS_KEY = "shautrade_orders_v1";
  const memory = {};
  const NAME_PREFIX = "SHAUTRADE_STATE_V1:";
  const CART_HASH = "#cart=";
  const ORDERS_HASH = "#orders=";

  H.storageError = false;

  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  /* window.name переживает переход между file:// страницами, даже если
     localStorage в браузере у каждой страницы свой. */
  function readMirror() {
    const raw = String(window.name || "");
    if (raw.indexOf(NAME_PREFIX) !== 0) return null;
    try {
      const data = JSON.parse(raw.slice(NAME_PREFIX.length));
      return data && typeof data === "object" ? data : null;
    } catch (error) {
      return null;
    }
  }

  function writeMirror(key, value) {
    const raw = String(window.name || "");
    if (raw !== "" && raw.indexOf(NAME_PREFIX) !== 0) return false;
    const data = readMirror() || {};
    data[key] = value;
    try {
      window.name = NAME_PREFIX + JSON.stringify(data);
      return true;
    } catch (error) {
      return false;
    }
  }

  function readJSON(key, fallback) {
    const mirror = readMirror();
    const mirrored = mirror && Object.prototype.hasOwnProperty.call(mirror, key);
    let raw = null;

    try {
      raw = window.localStorage.getItem(key);
    } catch (error) {
      H.storageError = true;
    }

    /* Сначала читаем localStorage: на общем домене он свежее зеркала.
       Зеркало нужно только там, где у новой страницы хранилище пустое. */
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (error) {
        /* битые данные, ниже попробуем зеркало и память */
      }
    }

    if (mirrored) return clone(mirror[key]);
    return Object.prototype.hasOwnProperty.call(memory, key) ? clone(memory[key]) : fallback;
  }

  function writeJSON(key, value) {
    const mirrored = writeMirror(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      H.storageError = false;
    } catch (error) {
      H.storageError = !mirrored;
      memory[key] = clone(value);
    }
  }

  /* Зеркало заполняет пустое хранилище новой страницы. Если в localStorage
     уже что-то есть, не перетираем его устаревшей копией из другой вкладки. */
  function syncMirrorToStorage(key) {
    const mirror = readMirror();
    if (!mirror || !Object.prototype.hasOwnProperty.call(mirror, key)) return;
    try {
      if (window.localStorage.getItem(key) !== null) return;
      window.localStorage.setItem(key, JSON.stringify(mirror[key]));
    } catch (error) {
      /* зеркало в window.name уже содержит данные */
    }
  }

  function readCartHash() {
    const hash = String(window.location.hash || "");
    if (hash.indexOf(CART_HASH) !== 0) return undefined;
    try {
      return JSON.parse(decodeURIComponent(hash.slice(CART_HASH.length)));
    } catch (error) {
      return null;
    }
  }

  function readOrdersHash() {
    const hash = String(window.location.hash || "");
    if (hash.indexOf(ORDERS_HASH) !== 0) return undefined;
    try {
      return JSON.parse(decodeURIComponent(hash.slice(ORDERS_HASH.length)));
    } catch (error) {
      return null;
    }
  }

  function cleanHash() {
    if (!window.history || !window.history.replaceState) return;
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (error) {
      /* history на file:// может быть ограничен */
    }
  }

  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (item) {
        return item && typeof item.id === "string" && Number.isFinite(Number(item.qty)) && Number(item.qty) > 0 && H.getProduct(item.id);
      })
      .map(function (item) {
        return { id: item.id, qty: Math.floor(Number(item.qty)) };
      });
  }

  H.hydrateCartFromHash = function () {
    const fromHash = readCartHash();
    if (fromHash === undefined) return;
    if (fromHash !== null) writeJSON(CART_KEY, normalizeCart(fromHash));
    cleanHash();
  };

  H.hydrateOrdersFromHash = function () {
    const fromHash = readOrdersHash();
    if (fromHash === undefined) return;
    if (fromHash !== null && Array.isArray(fromHash)) writeJSON(ORDERS_KEY, fromHash);
    cleanHash();
  };

  H.escapeHtml = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };

  H.getParam = function (name) {
    return new URLSearchParams(window.location.search).get(name) || "";
  };

  H.plural = function (n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  };

  H.formatPrice = function (value) {
    return new Intl.NumberFormat("ru-RU").format(Number(value) || 0) + "\u00A0₸";
  };

  H.formatDate = function (value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  };

  H.formatDateShort = function (value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(date);
  };

  /* Сумма прописью нужна для бумажного листа заявки. */
  const NUMBER_WORDS = {
    units: ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"],
    unitsF: ["", "одна", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"],
    teens: ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"],
    tens: ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"],
    hundreds: ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"]
  };

  function tripletWords(value, female) {
    const words = [];
    const hundreds = Math.floor(value / 100);
    const tens = Math.floor(value / 10) % 10;
    const units = value % 10;
    if (hundreds) words.push(NUMBER_WORDS.hundreds[hundreds]);
    if (tens === 1) {
      words.push(NUMBER_WORDS.teens[units]);
    } else {
      if (tens) words.push(NUMBER_WORDS.tens[tens]);
      if (units) words.push(female ? NUMBER_WORDS.unitsF[units] : NUMBER_WORDS.units[units]);
    }
    return words.join(" ");
  }

  H.numberToWordsRu = function (value) {
    const number = Math.max(0, Math.floor(Number(value) || 0));
    if (number === 0) return "ноль";
    const parts = [];
    const millions = Math.floor(number / 1000000);
    const thousands = Math.floor(number / 1000) % 1000;
    const rest = number % 1000;
    if (millions) {
      parts.push(tripletWords(millions, false) + " " + H.plural(millions, ["миллион", "миллиона", "миллионов"]));
    }
    if (thousands) {
      parts.push(tripletWords(thousands, true) + " " + H.plural(thousands, ["тысяча", "тысячи", "тысяч"]));
    }
    if (rest) parts.push(tripletWords(rest, false));
    return parts.join(" ");
  };

  H.priceInWords = function (value) {
    const number = Math.max(0, Math.round(Number(value) || 0));
    const words = H.numberToWordsRu(number) + " тенге";
    return words.charAt(0).toUpperCase() + words.slice(1) + ", 00 тиын";
  };

  H.getCategory = function (id) {
    return (H.categories || []).find(function (category) {
      return category.id === id;
    }) || null;
  };

  H.getProduct = function (id) {
    return (H.products || []).find(function (product) {
      return product.id === id;
    }) || null;
  };

  H.stockInfo = function (stock) {
    if (stock === "in") return { label: "В наличии", tone: "in" };
    if (stock === "order") return { label: "Под заказ", tone: "order" };
    return { label: "Уточнить наличие", tone: "ask" };
  };

  /* Фото-слот: снимок из 1С кладётся по пути из product.photo,
     пока файла нет, показываем честную техническую заглушку. */
  H.productMedia = function (product, options) {
    const opts = options || {};
    const category = H.getCategory(product.category);
    const iconName = category ? category.icon : "box";
    const size = opts.size === "sm" ? " photo-slot--sm" : opts.size === "lg" ? " photo-slot--lg" : "";
    const label = product.photo ? "Фото товара: " + product.name : "Фото товара: " + product.name + ". Снимок пока не загружен.";
    const role = opts.decorative
      ? ' aria-hidden="true"'
      : ' role="img" aria-label="' + H.escapeHtml(label) + '"';
    const inner =
      '<span class="photo-slot__inner" aria-hidden="true">' +
        H.icon(iconName) +
        '<span class="photo-slot__code">' + H.escapeHtml(product.sku) + '</span>' +
        '<span class="photo-slot__label">Фото</span>' +
      '</span>';

    if (!product.photo) {
      return '<span class="photo-slot' + size + '"' + role + '>' + inner + '</span>';
    }

    const width = opts.size === "lg" ? 960 : opts.size === "sm" ? 240 : 480;
    const height = opts.size === "lg" ? 960 : opts.size === "sm" ? 240 : 360;
    return (
      '<span class="photo-slot' + size + '"' + role + '>' +
        '<img class="photo-slot__img" src="' + H.escapeHtml(product.photo) + '" alt="" width="' + width + '" height="' + height + '"' +
          (opts.size === "lg" ? "" : ' loading="lazy"') + ' decoding="async" data-photo>' +
        '<span class="photo-slot__inner photo-slot__inner--fallback" aria-hidden="true" hidden>' +
          H.icon(iconName) +
          '<span class="photo-slot__code">' + H.escapeHtml(product.sku) + '</span>' +
          '<span class="photo-slot__label">Фото</span>' +
        '</span>' +
      '</span>'
    );
  };

  /* Снимок из 1С может не загрузиться: показываем технический слот. */
  document.addEventListener("error", function (event) {
    const img = event.target;
    if (!img || !img.matches || !img.matches("[data-photo]")) return;
    const slot = img.closest(".photo-slot");
    const fallback = slot ? slot.querySelector(".photo-slot__inner--fallback") : null;
    img.hidden = true;
    if (fallback) fallback.hidden = false;
  }, true);

  H.statusInfo = function (status) {
    const map = {
      new: { label: "Новая", tone: "new" },
      confirmed: { label: "Подтверждена", tone: "confirmed" },
      packed: { label: "Собрана", tone: "packed" },
      delivered: { label: "Доставлена", tone: "delivered" },
      canceled: { label: "Отменена", tone: "canceled" }
    };
    return map[status] || map.new;
  };

  H.getCart = function () {
    return normalizeCart(readJSON(CART_KEY, []));
  };

  H.getCartLines = function () {
    return H.getCart().map(function (item) {
      const product = H.getProduct(item.id);
      return {
        product: product,
        qty: item.qty,
        sum: product.price * item.qty
      };
    });
  };

  H.getCartCount = function () {
    return H.getCart().reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  };

  H.getCartTotal = function () {
    return H.getCartLines().reduce(function (sum, line) {
      return sum + line.sum;
    }, 0);
  };

  H.updateCartBadges = function () {
    const cart = H.getCart();
    const count = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    const hash = CART_HASH + encodeURIComponent(JSON.stringify(cart));

    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      const previous = el.getAttribute("data-count-value");
      el.textContent = count;
      el.classList.toggle("is-zero", count === 0);
      if (previous !== null && Number(previous) !== count) {
        el.classList.remove("is-pulse");
        /* перезапуск анимации на повторном добавлении */
        void el.offsetWidth;
        el.classList.add("is-pulse");
        window.setTimeout(function () {
          el.classList.remove("is-pulse");
        }, 700);
      }
      el.setAttribute("data-count-value", String(count));
    });

    document.querySelectorAll("[data-cart-link]").forEach(function (el) {
      el.setAttribute("aria-label", "Открыть заявку, товаров: " + count);
    });

    document.querySelectorAll('a[href^="cart.html"]').forEach(function (el) {
      el.setAttribute("href", "cart.html" + hash);
    });

    document.querySelectorAll('a[href^="catalog.html"], a[href^="index.html"]').forEach(function (el) {
      const base = el.getAttribute("href").split("#")[0];
      el.setAttribute("href", base + hash);
    });

    const orders = H.getOrders();
    const ordersHash = orders.length ? ORDERS_HASH + encodeURIComponent(JSON.stringify(orders)) : "";
    document.querySelectorAll('a[href^="admin.html"]').forEach(function (el) {
      el.setAttribute("href", "admin.html" + ordersHash);
    });
  };

  H.addToCart = function (id, qty, options) {
    const product = H.getProduct(id);
    if (!product) return false;
    const add = Math.max(1, Math.floor(Number(qty) || 1));
    const cart = H.getCart();
    const existing = cart.find(function (item) {
      return item.id === id;
    });
    if (existing) {
      existing.qty += add;
    } else {
      cart.push({ id: id, qty: add });
    }
    writeJSON(CART_KEY, cart);
    H.updateCartBadges();
    document.dispatchEvent(new CustomEvent("shautrade:cartchange", { detail: { id: id, qty: add } }));
    if (!options || !options.silent) {
      H.showToast(product.name + ": добавлено в заявку");
    }
    return true;
  };

  H.setCartQty = function (id, qty) {
    let cart = H.getCart();
    const next = Math.floor(Number(qty) || 0);
    if (next <= 0) {
      cart = cart.filter(function (item) {
        return item.id !== id;
      });
    } else {
      const existing = cart.find(function (item) {
        return item.id === id;
      });
      if (existing) existing.qty = next;
    }
    writeJSON(CART_KEY, cart);
    H.updateCartBadges();
    document.dispatchEvent(new CustomEvent("shautrade:cartchange"));
  };

  H.removeFromCart = function (id) {
    H.setCartQty(id, 0);
  };

  H.clearCart = function () {
    writeJSON(CART_KEY, []);
    H.updateCartBadges();
    document.dispatchEvent(new CustomEvent("shautrade:cartchange"));
  };

  H.getOrders = function () {
    const raw = readJSON(ORDERS_KEY, []);
    return Array.isArray(raw) ? raw : [];
  };

  H.saveOrder = function (order) {
    const orders = H.getOrders();
    orders.unshift(order);
    writeJSON(ORDERS_KEY, orders);
    return order;
  };

  H.updateOrderStatus = function (id, status) {
    const orders = H.getOrders();
    const order = orders.find(function (item) {
      return item.id === id;
    });
    if (order) {
      order.status = status;
      writeJSON(ORDERS_KEY, orders);
    }
    return order || null;
  };

  H.clearOrders = function () {
    writeJSON(ORDERS_KEY, []);
  };

  H.deleteOrder = function (id) {
    const orders = H.getOrders();
    const next = orders.filter(function (order) {
      return order.id !== id;
    });
    writeJSON(ORDERS_KEY, next);
    return next.length !== orders.length;
  };

  H.createOrderNumber = function () {
    const orders = H.getOrders();
    let max = 0;
    orders.forEach(function (order) {
      const match = String(order.number || "").match(/(\d+)$/);
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
    return "З-" + String(max + 1).padStart(4, "0");
  };

  H.seedDemoOrder = function () {
    const items = ["tovar-1", "tovar-5"].map(H.getProduct).filter(Boolean);
    const order = {
      id: "demo-" + Date.now(),
      number: H.createOrderNumber(),
      createdAt: new Date().toISOString(),
      customer: {
        name: "Тестовый клиент",
        phone: "+7 (7142) 00-00-00",
        company: "Магазин «Пример»",
        email: "demo@example.kz",
        comment: "Демо-заявка для проверки кабинета."
      },
      items: items.map(function (product) {
        return {
          id: product.id,
          sku: product.sku,
          name: product.name,
          qty: 2,
          price: product.price,
          volume: product.volume,
          packaging: product.packaging
        };
      }),
      total: items.reduce(function (sum, product) {
        return sum + product.price * 2;
      }, 0),
      status: "new"
    };
    H.saveOrder(order);
    return order;
  };

  let toastTimer = null;
  H.showToast = function (message) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      document.body.appendChild(region);
    }
    region.innerHTML = "";
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    }, 3600);
  };

  H.productCard = function (product) {
    const category = H.getCategory(product.category);
    const stock = H.stockInfo(product.stock);
    const categoryName = category ? category.name : "Каталог";
    return (
      '<article class="product-card" data-product-card="' + H.escapeHtml(product.id) + '">' +
        '<a class="product-card__media" href="product.html?id=' + encodeURIComponent(product.id) + '" aria-label="Открыть товар: ' + H.escapeHtml(product.name) + '">' +
          H.productMedia(product, { size: "card" }) +
          '<span class="stock stock--' + stock.tone + '">' + stock.label + '</span>' +
        '</a>' +
        '<div class="product-card__body">' +
          '<p class="product-card__meta">' + H.escapeHtml(categoryName) + " · " + H.escapeHtml(product.brand) + '</p>' +
          '<h3 class="product-card__title"><a href="product.html?id=' + encodeURIComponent(product.id) + '">' + H.escapeHtml(product.name) + '</a></h3>' +
          '<p class="product-card__pack">' + H.escapeHtml(product.volume) + ", " + H.escapeHtml(product.packaging) + " · кратно " + product.multiple + '</p>' +
          '<div class="product-card__bottom">' +
            '<p class="price">' + H.formatPrice(product.price) + '<span class="price__unit"> / ' + H.escapeHtml(product.packaging) + '</span></p>' +
            '<div class="product-card__order">' +
              '<div class="qty qty--card">' +
                '<button type="button" data-card-step="-1" aria-label="Уменьшить количество: ' + H.escapeHtml(product.name) + '">' + H.icon("minus") + '</button>' +
                '<label class="visually-hidden" for="card-qty-' + H.escapeHtml(product.id) + '">Количество: ' + H.escapeHtml(product.name) + '</label>' +
                '<input id="card-qty-' + H.escapeHtml(product.id) + '" type="number" inputmode="numeric" min="1" step="1" value="1" data-card-qty-input>' +
                '<button type="button" data-card-step="1" aria-label="Увеличить количество: ' + H.escapeHtml(product.name) + '">' + H.icon("plus") + '</button>' +
              '</div>' +
              '<button class="btn btn--primary btn--small" type="button" data-add="' + H.escapeHtml(product.id) + '">В заявку</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  };

  H.renderPopularGrid = function () {
    const grid = document.querySelector("[data-popular-grid]");
    if (!grid) return;
    const items = (H.products || []).filter(function (product) {
      return product.popular;
    }).slice(0, 4);
    grid.innerHTML = items.map(H.productCard).join("");
  };

  H.init = function () {
    H.hydrateIcons(document);
    H.updateCartBadges();
    H.renderPopularGrid();

    const year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();

    const demoDate = document.querySelector("[data-demo-date]");
    if (demoDate) demoDate.textContent = H.formatDateShort(new Date());

    document.querySelectorAll("[data-category-count]").forEach(function (el) {
      const id = el.getAttribute("data-category-count");
      const count = (H.products || []).filter(function (product) {
        return product.category === id;
      }).length;
      el.textContent = count + " " + H.plural(count, ["позиция", "позиции", "позиций"]);
    });

    const toggle = document.getElementById("menu-toggle");
    const menu = document.getElementById("mobile-menu");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        toggle.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
        menu.hidden = open;
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !menu.hidden) {
          menu.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Открыть меню");
          toggle.focus();
        }
      });
      menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          menu.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Открыть меню");
        });
      });
    }

    document.querySelectorAll("[data-search-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const value = String(new FormData(form).get("q") || "").trim();
        window.location.href = "catalog.html" + (value ? "?q=" + encodeURIComponent(value) : "");
      });
    });
  };

  document.addEventListener("click", function (event) {
    const stepButton = event.target.closest("[data-card-step]");
    if (stepButton) {
      const card = stepButton.closest("[data-product-card]");
      const input = card ? card.querySelector("[data-card-qty-input]") : null;
      if (!input) return;
      const step = Number(stepButton.getAttribute("data-card-step")) || 0;
      input.value = Math.max(1, (Math.floor(Number(input.value)) || 1) + step);
      return;
    }

    const button = event.target.closest("[data-add]");
    if (!button) return;
    event.preventDefault();
    const id = button.getAttribute("data-add");
    const card = button.closest("[data-product-card]");
    const input = card ? card.querySelector("[data-card-qty-input]") : null;
    const qty = Math.max(1, Math.floor(Number(input ? input.value : 1)) || 1);
    if (!H.addToCart(id, qty)) return;
    const label = button.getAttribute("data-label") || button.textContent;
    button.setAttribute("data-label", label);
    button.textContent = "Добавлено: " + qty;
    button.classList.add("is-added");
    window.setTimeout(function () {
      button.textContent = label;
      button.classList.remove("is-added");
    }, 1400);
  });

  document.addEventListener("change", function (event) {
    const input = event.target.closest("[data-card-qty-input]");
    if (!input) return;
    input.value = Math.max(1, Math.floor(Number(input.value)) || 1);
  });

  syncMirrorToStorage(CART_KEY);
  syncMirrorToStorage(ORDERS_KEY);
  H.hydrateCartFromHash();
  H.hydrateOrdersFromHash();

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    H.hydrateCartFromHash();
    H.hydrateOrdersFromHash();
    H.updateCartBadges();
  });

  /* Изменение корзины в другой вкладке на общем домене. */
  window.addEventListener("storage", function (event) {
    if (event.key !== CART_KEY && event.key !== ORDERS_KEY) return;
    H.updateCartBadges();
  });

  document.addEventListener("DOMContentLoaded", H.init);
})();
