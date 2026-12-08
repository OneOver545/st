/* Прайс-лист: фильтр, поиск, печать и выгрузка CSV. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  document.addEventListener("DOMContentLoaded", function () {
    const table = document.querySelector("[data-price-table]");
    const body = document.querySelector("[data-price-body]");
    if (!table || !body) return;

    const categorySelect = document.querySelector("[data-price-category]");
    const searchInput = document.querySelector("[data-price-search]");
    const countEl = document.querySelector("[data-price-count]");
    const emptyEl = document.querySelector("[data-price-empty]");
    const errorEl = document.querySelector("[data-price-error]");
    const forceError = H.getParam("state") === "error";
    const printDate = document.querySelector("[data-price-print-date]");
    if (printDate) printDate.textContent = H.formatDateShort(new Date());

    if (categorySelect) {
      categorySelect.insertAdjacentHTML("beforeend", (H.categories || []).map(function (category) {
        return '<option value="' + category.id + '">' + H.escapeHtml(category.name) + "</option>";
      }).join(""));
    }

    function currentRows() {
      const category = categorySelect ? categorySelect.value : "";
      const query = String(searchInput ? searchInput.value : "").trim().toLowerCase();
      return (H.products || []).filter(function (product) {
        if (category && product.category !== category) return false;
        if (query) {
          const haystack = (product.name + " " + product.sku + " " + product.brand).toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      });
    }

    function render() {
      if (forceError) {
        body.innerHTML = "";
        table.hidden = true;
        if (emptyEl) emptyEl.hidden = true;
        if (errorEl) errorEl.hidden = false;
        if (countEl) countEl.textContent = "";
        return;
      }

      const rows = currentRows();
      table.hidden = false;
      if (errorEl) errorEl.hidden = true;

      if (countEl) {
        countEl.textContent = rows.length
          ? "В прайсе " + rows.length + " " + H.plural(rows.length, ["позиция", "позиции", "позиций"])
          : "Ничего не найдено";
      }

      if (!rows.length) {
        body.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;

      function rowHtml(product) {
        const category = H.getCategory(product.category);
        const stock = H.stockInfo(product.stock);
        return (
          "<tr>" +
            '<td class="price-table__sku">' + H.escapeHtml(product.sku) + "</td>" +
            "<td><a class=\"text-link\" href=\"product.html?id=" + encodeURIComponent(product.id) + "\">" + H.escapeHtml(product.name) + "</a>" +
              '<div class="price-table__meta">' + H.escapeHtml(category ? category.name : "") + " · " + H.escapeHtml(product.brand) + "</div></td>" +
            "<td>" + H.escapeHtml(product.volume) + ", " + H.escapeHtml(product.packaging) + "</td>" +
            '<td class="num">' + product.multiple + "</td>" +
            "<td><span class=\"stock stock--" + stock.tone + "\">" + stock.label + "</span></td>" +
            '<td class="num"><strong>' + H.formatPrice(product.price) + "</strong></td>" +
          "</tr>"
        );
      }

      const activeCategory = categorySelect ? categorySelect.value : "";
      if (activeCategory) {
        body.innerHTML = rows.map(rowHtml).join("");
        return;
      }

      /* Весь прайс читается группами, как в 1С, а не одной простынёй. */
      const groups = (H.categories || []).map(function (category) {
        return {
          category: category,
          items: rows.filter(function (product) {
            return product.category === category.id;
          })
        };
      }).filter(function (group) {
        return group.items.length > 0;
      });

      body.innerHTML = groups.map(function (group) {
        return (
          '<tr class="price-group">' +
            '<th colspan="6" scope="colgroup">' + H.escapeHtml(group.category.name) +
              '<span class="price-group__count">' + group.items.length + " " + H.plural(group.items.length, ["позиция", "позиции", "позиций"]) + "</span>" +
            "</th>" +
          "</tr>" +
          group.items.map(rowHtml).join("")
        );
      }).join("");
    }

    if (categorySelect) categorySelect.addEventListener("change", render);
    if (searchInput) {
      let timer = null;
      searchInput.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(render, 140);
      });
    }

    const reset = document.querySelector("[data-price-reset]");
    if (reset) {
      reset.addEventListener("click", function () {
        if (categorySelect) categorySelect.value = "";
        if (searchInput) searchInput.value = "";
        render();
      });
    }

    const retry = document.querySelector("[data-price-retry]");
    if (retry) {
      retry.addEventListener("click", function () {
        window.location.href = "price.html";
      });
    }

    const print = document.querySelector("[data-price-print]");
    if (print) {
      print.addEventListener("click", function () {
        window.print();
      });
    }

    const csv = document.querySelector("[data-price-csv]");
    if (csv) {
      csv.addEventListener("click", function () {
        const rows = currentRows();
        if (!rows.length) {
          H.showToast("Нечего выгружать: в прайсе нет позиций");
          return;
        }
        const header = ["Артикул", "Товар", "Бренд", "Группа", "Фасовка", "Кратность", "Наличие", "Цена, KZT"];
        const lines = rows.map(function (product) {
          const category = H.getCategory(product.category);
          return [
            product.sku,
            product.name,
            product.brand,
            category ? category.name : "",
            product.volume + ", " + product.packaging,
            String(product.multiple),
            H.stockInfo(product.stock).label,
            String(product.price)
          ].map(function (cell) {
            return '"' + String(cell).replace(/"/g, '""') + '"';
          }).join(";");
        });
        const content = "\uFEFF" + [header.map(function (cell) { return '"' + cell + '"'; }).join(";")].concat(lines).join("\r\n");
        const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "shau-trade-price-demo.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        H.showToast("CSV выгружен: " + rows.length + " " + H.plural(rows.length, ["позиция", "позиции", "позиций"]));
      });
    }

    /* Скелетон на доли секунды, затем таблица. */
    if (!forceError) {
      body.innerHTML = '<tr><td colspan="6">Загружаем прайс...</td></tr>';
      window.setTimeout(render, 260);
    } else {
      render();
    }
  });
})();
