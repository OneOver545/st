/* Корзина и заявка: состав, количество, быстрый заказ по артикулам, валидация. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  document.addEventListener("DOMContentLoaded", function () {
    const layout = document.querySelector("[data-cart-layout]");
    if (!layout) return;

    const loading = document.querySelector("[data-cart-loading]");
    const empty = document.querySelector("[data-cart-empty]");
    const errorPanel = document.querySelector("[data-cart-error]");
    const success = document.querySelector("[data-cart-success]");
    const itemsEl = document.querySelector("[data-cart-items]");
    const cartHead = document.querySelector(".cart-head");
    const quickOrder = document.querySelector("[data-quick-order]");
    const summary = document.querySelector("[data-cart-summary]");
    const summaryPositions = document.querySelector("[data-summary-positions]");
    const summaryUnits = document.querySelector("[data-summary-units]");
    const summaryTotal = document.querySelector("[data-summary-total]");
    const summaryWords = document.querySelector("[data-summary-words]");
    const cartNote = document.querySelector("[data-cart-note]");
    const form = document.querySelector("[data-checkout-form]");
    const formError = document.querySelector("[data-form-error]");
    const successNumber = document.querySelector("[data-success-number]");
    const successSummary = document.querySelector("[data-success-summary]");
    const successWords = document.querySelector("[data-success-words]");

    const printDate = document.querySelector("[data-cart-print-date]");
    if (printDate) printDate.textContent = H.formatDateShort(new Date());

    window.setTimeout(function () {
      if (loading) loading.hidden = true;
      layout.hidden = false;
      if (errorPanel) errorPanel.hidden = !H.storageError;
      render();
    }, 240);

    function render() {
      const lines = H.getCartLines();
      const count = H.getCartCount();

      if (errorPanel) errorPanel.hidden = !H.storageError;

      if (!lines.length) {
        itemsEl.innerHTML = "";
        layout.hidden = false;
        if (cartHead) cartHead.hidden = true;
        if (summary) summary.hidden = true;
        if (quickOrder) quickOrder.hidden = false;
        if (empty) empty.hidden = H.storageError;
        if (success) success.hidden = true;
        if (errorPanel) errorPanel.hidden = !H.storageError;
        return;
      }

      if (empty) empty.hidden = true;
      if (success) success.hidden = true;
      if (cartHead) cartHead.hidden = false;
      if (summary) summary.hidden = false;
      if (quickOrder) quickOrder.hidden = false;

      itemsEl.innerHTML = lines.map(function (line) {
        const product = line.product;
        return (
          '<li class="cart-item" data-cart-id="' + H.escapeHtml(product.id) + '">' +
            '<div class="cart-item__media">' + H.productMedia(product, { size: "sm", decorative: true }) + '</div>' +
            '<div class="cart-item__info">' +
              '<a href="product.html?id=' + encodeURIComponent(product.id) + '">' + H.escapeHtml(product.name) + '</a>' +
              '<p>' + H.escapeHtml(product.sku) + ' · ' + H.escapeHtml(product.volume) + ', ' + H.escapeHtml(product.packaging) + '</p>' +
              '<p>' + H.formatPrice(product.price) + ' за упаковку, кратно ' + product.multiple + '</p>' +
            '</div>' +
            '<div class="qty cart-item__qty">' +
              '<button type="button" data-cart-step="-1" aria-label="Уменьшить количество: ' + H.escapeHtml(product.name) + '">' + H.icon("minus") + '</button>' +
              '<label class="visually-hidden" for="qty-' + H.escapeHtml(product.id) + '">Количество: ' + H.escapeHtml(product.name) + '</label>' +
              '<input id="qty-' + H.escapeHtml(product.id) + '" type="number" inputmode="numeric" min="1" step="1" value="' + line.qty + '" data-cart-qty>' +
              '<button type="button" data-cart-step="1" aria-label="Увеличить количество: ' + H.escapeHtml(product.name) + '">' + H.icon("plus") + '</button>' +
            '</div>' +
            '<p class="cart-item__sum">' + H.formatPrice(line.sum) + '</p>' +
            '<button class="icon-btn cart-item__remove" type="button" data-cart-remove aria-label="Убрать из заявки: ' + H.escapeHtml(product.name) + '">' + H.icon("trash") + '</button>' +
          '</li>'
        );
      }).join("");

      if (summaryPositions) summaryPositions.textContent = String(lines.length);
      if (summaryUnits) summaryUnits.textContent = String(count);
      const total = H.getCartTotal();
      if (summaryTotal) summaryTotal.textContent = H.formatPrice(total);
      if (summaryWords) summaryWords.textContent = total ? H.priceInWords(total) : "";
      if (cartNote) {
        cartNote.textContent = lines.length + " " + H.plural(lines.length, ["позиция", "позиции", "позиций"]) + " · количество меняется тут";
      }

      bindItemEvents();
    }

    function bindItemEvents() {
      itemsEl.querySelectorAll(".cart-item").forEach(function (row) {
        const id = row.getAttribute("data-cart-id");
        const input = row.querySelector("[data-cart-qty]");

        row.querySelectorAll("[data-cart-step]").forEach(function (button) {
          button.addEventListener("click", function () {
            const step = Number(button.getAttribute("data-cart-step")) || 0;
            const current = Math.max(1, Math.floor(Number(input.value)) || 1);
            H.setCartQty(id, current + step);
            render();
          });
        });

        if (input) {
          input.addEventListener("change", function () {
            H.setCartQty(id, Math.max(0, Math.floor(Number(input.value)) || 0));
            render();
          });
        }

        const remove = row.querySelector("[data-cart-remove]");
        if (remove) {
          remove.addEventListener("click", function () {
            H.setCartQty(id, 0);
            H.showToast("Позиция убрана из заявки");
            render();
          });
        }
      });
    }

    /* Быстрый заказ по артикулам */
    const quickInput = document.querySelector("[data-quick-order-input]");
    const quickAdd = document.querySelector("[data-quick-order-add]");
    const quickResult = document.querySelector("[data-quick-order-result]");

    if (quickAdd) {
      quickAdd.addEventListener("click", function () {
        const raw = String(quickInput ? quickInput.value : "").trim();
        if (!raw) {
          if (quickResult) quickResult.textContent = "Введите артикул.";
          return;
        }

        const added = [];
        const unknown = [];
        raw.split(/\r?\n/).forEach(function (line) {
          const clean = line.trim();
          if (!clean) return;
          const parts = clean.split(/\s+/);
          const code = parts[0];
          const qty = Math.max(1, Math.floor(Number(parts[1])) || 1);
          const product = (H.products || []).find(function (item) {
            return item.sku.toLowerCase() === code.toLowerCase() || item.id.toLowerCase() === code.toLowerCase();
          });
          if (!product) {
            unknown.push(code);
            return;
          }
          H.addToCart(product.id, qty, { silent: true });
          added.push(product.sku + ", " + qty + " " + H.plural(qty, ["упаковка", "упаковки", "упаковок"]));
        });

        if (quickInput) quickInput.value = "";
        render();

        const messages = [];
        if (added.length) messages.push("Добавлено: " + added.join(", ") + ".");
        if (unknown.length) messages.push("Нет такого: " + unknown.join(", ") + ". Проверьте артикул.");
        if (!added.length && !unknown.length) messages.push("Не понял строки. Формат: ST-0001 4.");
        if (quickResult) quickResult.textContent = messages.join(" ");
        if (added.length) H.showToast("Добавлено позиций: " + added.length);
      });
    }

    /* Очистка заявки */
    const clearButton = document.querySelector("[data-cart-clear]");
    if (clearButton) {
      clearButton.addEventListener("click", function () {
        H.clearCart();
        render();
        H.showToast("Заявка очищена");
      });
    }

    const printButton = document.querySelector("[data-cart-print]");
    if (printButton) {
      printButton.addEventListener("click", function () {
        if (!H.getCartLines().length) {
          H.showToast("Заявка пустая, печатать нечего");
          return;
        }
        window.print();
      });
    }

    /* Валидация и отправка */
    function setFieldError(field, hasError) {
      const wrapper = field.closest(".field");
      if (wrapper) wrapper.classList.toggle("has-error", hasError);
      field.setAttribute("aria-invalid", hasError ? "true" : "false");
    }

    function validate() {
      const name = form.elements.name;
      const phone = form.elements.phone;
      const email = form.elements.email;
      const consent = form.elements.consent;

      const digits = String(phone.value).replace(/\D/g, "");
      const checks = [
        { field: name, bad: name.value.trim().length < 2 },
        { field: phone, bad: digits.length < 10 },
        { field: email, bad: email.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) },
        { field: consent, bad: !consent.checked }
      ];

      checks.forEach(function (check) {
        setFieldError(check.field, check.bad);
      });

      const firstBad = checks.find(function (check) { return check.bad; });
      if (firstBad) {
        if (formError) {
          formError.hidden = false;
          formError.textContent = "Проверьте поля и отправьте ещё раз.";
        }
        firstBad.field.focus();
        return false;
      }

      if (formError) {
        formError.hidden = true;
        formError.textContent = "";
      }
      return true;
    }

    if (form) {
      form.addEventListener("input", function (event) {
        if (event.target.matches("input, textarea")) {
          setFieldError(event.target, false);
        }
      });

      form.addEventListener("change", function (event) {
        if (event.target.matches("input[type=checkbox]")) {
          setFieldError(event.target, false);
        }
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validate()) return;

        const lines = H.getCartLines();
        if (!lines.length) {
          render();
          return;
        }

        const order = {
          id: "order-" + Date.now(),
          number: H.createOrderNumber(),
          createdAt: new Date().toISOString(),
          customer: {
            name: form.elements.name.value.trim(),
            phone: form.elements.phone.value.trim(),
            company: form.elements.company.value.trim(),
            email: form.elements.email.value.trim(),
            comment: form.elements.comment.value.trim()
          },
          items: lines.map(function (line) {
            return {
              id: line.product.id,
              sku: line.product.sku,
              name: line.product.name,
              qty: line.qty,
              price: line.product.price,
              volume: line.product.volume,
              packaging: line.product.packaging
            };
          }),
          total: H.getCartTotal(),
          status: "new"
        };

        try {
          H.saveOrder(order);
        } catch (error) {
          H.storageError = true;
        }

        if (H.storageError) {
          if (errorPanel) {
            errorPanel.hidden = false;
            errorPanel.focus();
          }
          return;
        }

        const positionText = lines.length + " " + H.plural(lines.length, ["позиция", "позиции", "позиций"]);
        if (successNumber) successNumber.textContent = order.number;
        if (successSummary) {
          successSummary.textContent = "Заявка на " + positionText + ", сумма по прайсу " + H.formatPrice(order.total) + ".";
        }
        if (successWords) successWords.textContent = H.priceInWords(order.total);

        H.clearCart();
        itemsEl.innerHTML = "";
        if (cartHead) cartHead.hidden = true;
        if (summary) summary.hidden = true;
        if (quickOrder) quickOrder.hidden = true;
        if (empty) empty.hidden = true;
        if (success) {
          success.hidden = false;
          success.focus();
        }
        form.reset();
        form.querySelectorAll(".has-error").forEach(function (el) {
          el.classList.remove("has-error");
        });
        H.showToast("Заявка " + order.number + " сохранена в браузере");
      });
    }
  });
})();
