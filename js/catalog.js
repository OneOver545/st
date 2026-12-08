/* Каталог: фильтры, поиск, сортировка и состояния загрузки. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("filters-form");
    const grid = document.querySelector("[data-catalog-grid]");
    if (!form || !grid) return;

    const categoryBox = document.querySelector("[data-filter-categories]");
    const brandBox = document.querySelector("[data-filter-brands]");
    const searchInput = document.querySelector("[data-catalog-search]");
    const sortSelect = document.querySelector("[data-catalog-sort]");
    const countEl = document.querySelector("[data-catalog-count]");
    const loadingEl = document.querySelector("[data-catalog-loading]");
    const emptyEl = document.querySelector("[data-catalog-empty]");
    const errorEl = document.querySelector("[data-catalog-error]");
    const filters = document.getElementById("filters");
    const quickBox = document.querySelector("[data-catalog-quick]");
    const activeBox = document.querySelector("[data-active-filters]");
    const chipsBox = document.querySelector("[data-filter-chips]");
    const backdrop = document.querySelector("[data-filters-backdrop]");
    const viewButtons = document.querySelectorAll("[data-view]");

    const params = new URLSearchParams(window.location.search);
    const forceError = params.get("state") === "error";

    const selected = {
      categories: (params.get("category") || "").split(",").filter(Boolean),
      stock: (params.get("stock") || "").split(",").filter(Boolean),
      brands: (params.get("brand") || "").split(",").filter(Boolean)
    };

    /* На мобильных панель фильтров начинается свёрнутой. */
    if (window.matchMedia("(max-width: 900px)").matches && filters) {
      filters.removeAttribute("open");
    }

    categoryBox.innerHTML = (H.categories || []).map(function (category) {
      const count = (H.products || []).filter(function (product) {
        return product.category === category.id;
      }).length;
      const checked = selected.categories.indexOf(category.id) !== -1 ? " checked" : "";
      return (
        '<label><input type="checkbox" name="category" value="' + category.id + '"' + checked + ">" +
        H.escapeHtml(category.name) + ' <span class="filter-count">' + count + "</span></label>"
      );
    }).join("");

    const brands = Array.from(new Set((H.products || []).map(function (product) {
      return product.brand;
    }))).sort(function (a, b) {
      return a.localeCompare(b, "ru");
    });

    brandBox.innerHTML = brands.map(function (brand) {
      const checked = selected.brands.indexOf(brand) !== -1 ? " checked" : "";
      return '<label><input type="checkbox" name="brand" value="' + H.escapeHtml(brand) + '"' + checked + ">" + H.escapeHtml(brand) + "</label>";
    }).join("");

    form.querySelectorAll('input[name="stock"]').forEach(function (input) {
      input.checked = selected.stock.indexOf(input.value) !== -1;
    });

    if (searchInput) searchInput.value = params.get("q") || "";
    if (sortSelect) sortSelect.value = params.get("sort") || "default";

    function getChecked(name) {
      return Array.from(form.querySelectorAll('input[name="' + name + '"]:checked')).map(function (input) {
        return input.value;
      });
    }

    function updateQuick() {
      if (!quickBox) return;
      const checked = getChecked("category");
      const allActive = checked.length === 0;
      quickBox.innerHTML =
        '<button class="chip' + (allActive ? " chip--active" : "") + '" type="button" data-quick-category="" aria-pressed="' + allActive + '">' +
          "Все <span class=\"chip__count\">" + (H.products || []).length + "</span>" +
        "</button>" +
        (H.categories || []).map(function (category) {
          const count = (H.products || []).filter(function (product) {
            return product.category === category.id;
          }).length;
          const active = checked.indexOf(category.id) !== -1;
          return (
            '<button class="chip' + (active ? " chip--active" : "") + '" type="button" data-quick-category="' + category.id + '" aria-pressed="' + active + '">' +
              H.escapeHtml(category.name) + ' <span class="chip__count">' + count + "</span>" +
            "</button>"
          );
        }).join("");
    }

    function updateActive(state) {
      if (!activeBox || !chipsBox) return;
      const chips = [];
      state.categories.forEach(function (id) {
        const category = H.getCategory(id);
        chips.push({ type: "category", value: id, label: category ? category.name : id });
      });
      state.stock.forEach(function (value) {
        chips.push({ type: "stock", value: value, label: H.stockInfo(value).label });
      });
      state.brands.forEach(function (value) {
        chips.push({ type: "brand", value: value, label: value });
      });
      if (state.q) chips.push({ type: "q", value: state.q, label: "«" + state.q + "»" });

      activeBox.hidden = chips.length === 0;
      chipsBox.innerHTML = chips.map(function (chip) {
        return (
          '<button class="chip chip--removable" type="button" data-remove-filter="' + chip.type + '" data-remove-value="' + H.escapeHtml(chip.value) + '" aria-label="Убрать фильтр: ' + H.escapeHtml(chip.label) + '">' +
            H.escapeHtml(chip.label) + ' <span class="chip__x" aria-hidden="true">×</span>' +
          "</button>"
        );
      }).join("");
    }

    function showState(state) {
      if (loadingEl) loadingEl.hidden = state !== "loading";
      grid.hidden = state !== "ready";
      if (emptyEl) emptyEl.hidden = state !== "empty";
      if (errorEl) errorEl.hidden = state !== "error";
    }

    function writeUrl(state) {
      const url = new URL(window.location.href);
      const next = new URLSearchParams();
      if (state.q) next.set("q", state.q);
      if (state.categories.length) next.set("category", state.categories.join(","));
      if (state.stock.length) next.set("stock", state.stock.join(","));
      if (state.brands.length) next.set("brand", state.brands.join(","));
      if (state.sort && state.sort !== "default") next.set("sort", state.sort);
      if (view === "list") next.set("view", "list");
      url.search = next.toString();
      window.history.replaceState(null, "", url);
    }

    function render() {
      if (forceError) {
        showState("error");
        if (countEl) countEl.textContent = "";
        return;
      }

      const state = {
        q: String(searchInput ? searchInput.value : "").trim().toLowerCase(),
        categories: getChecked("category"),
        stock: getChecked("stock"),
        brands: getChecked("brand"),
        sort: sortSelect ? sortSelect.value : "default"
      };

      updateQuick();
      updateActive(state);

      let items = (H.products || []).filter(function (product) {
        if (state.categories.length && state.categories.indexOf(product.category) === -1) return false;
        if (state.stock.length && state.stock.indexOf(product.stock) === -1) return false;
        if (state.brands.length && state.brands.indexOf(product.brand) === -1) return false;
        if (state.q) {
          const haystack = [product.name, product.sku, product.brand, product.volume, product.description, (H.getCategory(product.category) || {}).name]
            .join(" ")
            .toLowerCase();
          if (haystack.indexOf(state.q) === -1) return false;
        }
        return true;
      });

      if (state.sort === "price-asc") {
        items.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === "price-desc") {
        items.sort(function (a, b) { return b.price - a.price; });
      } else if (state.sort === "name") {
        items.sort(function (a, b) { return a.name.localeCompare(b.name, "ru"); });
      } else {
        items.sort(function (a, b) { return Number(b.popular) - Number(a.popular); });
      }

      writeUrl(state);

      if (countEl) {
        countEl.textContent = items.length
          ? "Найдено " + items.length + " " + H.plural(items.length, ["позиция", "позиции", "позиций"])
          : "Ничего не найдено";
      }

      if (!items.length) {
        grid.innerHTML = "";
        showState("empty");
        return;
      }

      grid.innerHTML = items.map(H.productCard).join("");
      showState("ready");
    }

    let debounce = null;
    function scheduleRender() {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(render, 140);
    }

    /* Вид каталога: плитка или плотный список для сверки цен. */
    let view = params.get("view") === "list" ? "list" : "grid";
    function applyView() {
      grid.classList.toggle("product-grid--list", view === "list");
      viewButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-view") === view));
      });
    }
    viewButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        view = button.getAttribute("data-view") === "list" ? "list" : "grid";
        applyView();
        render();
      });
    });
    applyView();

    if (quickBox) {
      quickBox.addEventListener("click", function (event) {
        const button = event.target.closest("[data-quick-category]");
        if (!button) return;
        const id = button.getAttribute("data-quick-category");
        form.querySelectorAll('input[name="category"]').forEach(function (input) {
          if (!id) {
            input.checked = false;
          } else if (input.value === id) {
            input.checked = !input.checked;
          }
        });
        render();
      });
    }

    if (activeBox) {
      activeBox.addEventListener("click", function (event) {
        const button = event.target.closest("[data-remove-filter]");
        if (!button) return;
        const type = button.getAttribute("data-remove-filter");
        const value = button.getAttribute("data-remove-value");
        if (type === "q") {
          if (searchInput) searchInput.value = "";
        } else {
          form.querySelectorAll('input[name="' + type + '"]').forEach(function (input) {
            if (input.value === value) input.checked = false;
          });
        }
        render();
      });
    }

    form.addEventListener("change", render);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    if (searchInput) searchInput.addEventListener("input", scheduleRender);
    if (sortSelect) sortSelect.addEventListener("change", render);

    document.querySelectorAll("[data-filter-reset], [data-filter-reset-all]").forEach(function (button) {
      button.addEventListener("click", function () {
        form.reset();
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "default";
        render();
      });
    });

    const retry = document.querySelector("[data-catalog-retry]");
    if (retry) {
      retry.addEventListener("click", function () {
        window.location.href = "catalog.html";
      });
    }

    /* На мобильном фильтры работают как выдвижная панель поверх списка. */
    const mobileFilters = window.matchMedia("(max-width: 900px)");
    function closeFilters() {
      if (!filters || !filters.open) return;
      filters.open = false;
      const summary = filters.querySelector("summary");
      if (summary) summary.focus();
    }
    function syncDrawer() {
      if (!filters) return;
      const open = filters.open && mobileFilters.matches;
      document.body.classList.toggle("filters-open", open);
      if (backdrop) backdrop.hidden = !open;
    }
    if (filters) {
      filters.addEventListener("toggle", syncDrawer);
      const closeButton = document.querySelector("[data-filter-close]");
      if (closeButton) closeButton.addEventListener("click", closeFilters);
      if (backdrop) backdrop.addEventListener("click", closeFilters);
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeFilters();
      });
      mobileFilters.addEventListener("change", function () {
        filters.open = !mobileFilters.matches;
        syncDrawer();
      });
      syncDrawer();
    }

    /* Показ скелетона при первом открытии, чтобы состояние загрузки было видно. */
    showState("loading");
    window.setTimeout(render, 320);
  });
})();
