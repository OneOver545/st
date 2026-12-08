/* Демо-кабинет заявок: список, статусы, печать и состояния. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  document.addEventListener("DOMContentLoaded", function () {
    const list = document.querySelector("[data-admin-list]");
    if (!list) return;

    const loading = document.querySelector("[data-admin-loading]");
    const empty = document.querySelector("[data-admin-empty]");
    const errorPanel = document.querySelector("[data-admin-error]");
    const alertBox = document.querySelector("[data-admin-alert]");
    const statusFilter = document.querySelector("[data-admin-status]");
    const filtersBox = document.querySelector("[data-admin-filters]");
    const statNew = document.querySelector("[data-stat-new]");
    const statTotal = document.querySelector("[data-stat-total]");
    const statSum = document.querySelector("[data-stat-sum]");
    const forceError = H.getParam("state") === "error";
    let activeStatus = statusFilter ? statusFilter.value : "all";

    const STATUS_CHIPS = [
      { value: "all", label: "Все" },
      { value: "new", label: "Новые" },
      { value: "confirmed", label: "Подтверждённые" },
      { value: "packed", label: "Собранные" },
      { value: "delivered", label: "Доставленные" },
      { value: "canceled", label: "Отменённые" }
    ];

    function notify(message) {
      if (!alertBox) return;
      alertBox.textContent = message;
      alertBox.hidden = false;
    }

    window.setTimeout(function () {
      if (loading) loading.hidden = true;
      render();
    }, 220);

    function render() {
      if (forceError || H.storageError) {
        if (errorPanel) errorPanel.hidden = false;
        if (empty) empty.hidden = true;
        list.hidden = true;
        if (loading) loading.hidden = true;
        return;
      }

      if (errorPanel) errorPanel.hidden = true;

      const orders = H.getOrders();
      const active = orders.filter(function (order) {
        return order.status !== "canceled";
      });

      if (statNew) {
        statNew.textContent = String(orders.filter(function (order) {
          return order.status === "new";
        }).length);
      }
      if (statTotal) statTotal.textContent = String(orders.length);
      if (statSum) {
        statSum.textContent = H.formatPrice(active.reduce(function (sum, order) {
          return sum + (Number(order.total) || 0);
        }, 0));
      }

      const filter = activeStatus;
      const counts = {
        all: orders.length
      };
      orders.forEach(function (order) {
        counts[order.status] = (counts[order.status] || 0) + 1;
      });
      if (filtersBox) {
        filtersBox.innerHTML = STATUS_CHIPS.map(function (chip) {
          const active = chip.value === filter;
          const count = counts[chip.value] || 0;
          return (
            '<button class="chip' + (active ? " chip--active" : "") + '" type="button" data-admin-status-chip="' + chip.value + '" aria-pressed="' + active + '">' +
              chip.label + ' <span class="chip__count">' + count + "</span>" +
            "</button>"
          );
        }).join("");
      }

      const visible = filter === "all" ? orders : orders.filter(function (order) {
        return order.status === filter;
      });

      if (!visible.length) {
        list.innerHTML = "";
        list.hidden = true;
        if (empty) {
          empty.hidden = false;
          const title = empty.querySelector("h2");
          const note = empty.querySelector("p");
          if (orders.length) {
            if (title) title.textContent = "Заявок с таким статусом нет";
            if (note) note.textContent = "Выберите другой статус или покажите все заявки.";
          } else {
            if (title) title.textContent = "Заявок пока нет";
            if (note) note.textContent = "Заявок нет. Добавьте демо-заявку или отправьте её с сайта.";
          }
        }
        return;
      }

      if (empty) empty.hidden = true;
      list.innerHTML = visible.map(orderCard).join("");
      list.hidden = false;
      bindCards();
    }

    function orderCard(order) {
      const status = H.statusInfo(order.status);
      const customer = order.customer || {};
      const items = Array.isArray(order.items) ? order.items : [];
      const phoneDigits = String(customer.phone || "").replace(/\D/g, "");

      const rows = items.map(function (item) {
        const sum = (Number(item.price) || 0) * (Number(item.qty) || 0);
        return (
          "<tr>" +
            "<td>" + H.escapeHtml(item.name || "") + '<div class="order-items__meta">' + H.escapeHtml(item.sku || "") + " · " + H.escapeHtml(item.volume || "") + ", " + H.escapeHtml(item.packaging || "") + "</div></td>" +
            '<td class="num">' + (Number(item.qty) || 0) + "</td>" +
            '<td class="num">' + H.formatPrice(sum) + "</td>" +
          "</tr>"
        );
      }).join("");

      const contact = [];
      if (customer.company) contact.push("<p><strong>" + H.escapeHtml(customer.company) + "</strong></p>");
      contact.push("<p>" + H.escapeHtml(customer.name || "Без имени") + "</p>");
      if (customer.phone) {
        contact.push('<p><a href="tel:+' + H.escapeHtml(phoneDigits) + '">' + H.escapeHtml(customer.phone) + "</a></p>");
      }
      if (customer.email) {
        contact.push('<p><a href="mailto:' + H.escapeHtml(customer.email) + '">' + H.escapeHtml(customer.email) + "</a></p>");
      }

      return (
        '<article class="order-card" data-order-id="' + H.escapeHtml(order.id) + '">' +
          '<header class="order-card__head">' +
            "<div>" +
              '<p class="order-number">' + H.escapeHtml(order.number || "Без номера") + "</p>" +
              '<p class="order-card__date">' + H.formatDate(order.createdAt) + "</p>" +
            "</div>" +
            '<span class="order-stamp order-stamp--' + status.tone + '">' + status.label + "</span>" +
          "</header>" +
          '<div class="order-card__body">' +
            '<div class="order-customer">' + contact.join("") + "</div>" +
            (items.length
              ? '<table class="order-items">' +
                  '<caption class="visually-hidden">Состав заявки ' + H.escapeHtml(order.number || "") + "</caption>" +
                  "<thead><tr><th scope=\"col\">Товар</th><th scope=\"col\">Кол-во</th><th scope=\"col\">Сумма</th></tr></thead>" +
                  "<tbody>" + rows + "</tbody>" +
                "</table>"
              : '<p class="form-note">Состав заявки пуст.</p>') +
            (customer.comment ? '<p class="order-comment"><strong>Комментарий:</strong> ' + H.escapeHtml(customer.comment) + "</p>" : "") +
          "</div>" +
          '<footer class="order-card__foot">' +
            '<p class="order-total">' + H.formatPrice(order.total) + "</p>" +
            '<div class="order-controls">' +
              '<label>Статус <select data-order-status aria-label="Статус заявки ' + H.escapeHtml(order.number || "") + '">' +
                ["new", "confirmed", "packed", "delivered", "canceled"].map(function (value) {
                  const info = H.statusInfo(value);
                  return '<option value="' + value + '"' + (order.status === value ? " selected" : "") + ">" + info.label + "</option>";
                }).join("") +
              "</select></label>" +
              '<button class="btn btn--ghost btn--small" type="button" data-order-print>Печать</button>' +
              '<button class="btn btn--ghost btn--small" type="button" data-order-delete>Удалить</button>' +
            "</div>" +
          "</footer>" +
        "</article>"
      );
    }

    function bindCards() {
      list.querySelectorAll(".order-card").forEach(function (card) {
        const id = card.getAttribute("data-order-id");

        const select = card.querySelector("[data-order-status]");
        if (select) {
          select.addEventListener("change", function () {
            const updated = H.updateOrderStatus(id, select.value);
            if (updated) {
              notify("Заявка " + updated.number + ": статус «" + H.statusInfo(updated.status).label + "».");
              render();
            }
          });
        }

        const print = card.querySelector("[data-order-print]");
        if (print) {
          print.addEventListener("click", function () {
            document.body.classList.add("is-printing");
            card.classList.add("is-print-target");
            window.print();
            window.setTimeout(function () {
              document.body.classList.remove("is-printing");
              card.classList.remove("is-print-target");
            }, 500);
          });
        }

        const remove = card.querySelector("[data-order-delete]");
        if (remove) {
          remove.addEventListener("click", function () {
            if (!window.confirm("Удалить заявку? Отменить это будет нельзя.")) return;
            H.deleteOrder(id);
            notify("Заявка удалена из этого браузера.");
            render();
          });
        }
      });
    }

    document.querySelectorAll("[data-admin-seed]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (forceError) {
          notify("В режиме ошибки добавление недоступно. Уберите параметр state=error из адреса.");
          return;
        }
        const order = H.seedDemoOrder();
        notify("Добавлена демо-заявка " + order.number + ".");
        render();
      });
    });

    const clear = document.querySelector("[data-admin-clear]");
    if (clear) {
      clear.addEventListener("click", function () {
        if (!H.getOrders().length) {
          notify("Удалять нечего: заявок нет.");
          return;
        }
        if (!window.confirm("Удалить все заявки из этого браузера?")) return;
        H.clearOrders();
        notify("Все демо-заявки удалены.");
        render();
      });
    }

    const refresh = document.querySelector("[data-admin-refresh]");
    if (refresh) {
      refresh.addEventListener("click", function () {
        render();
        notify("Список обновлён: " + H.getOrders().length + " " + H.plural(H.getOrders().length, ["заявка", "заявки", "заявок"]) + ".");
      });
    }

    const retry = document.querySelector("[data-admin-retry]");
    if (retry) {
      retry.addEventListener("click", function () {
        window.location.href = "admin.html";
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener("change", function () {
        activeStatus = statusFilter.value;
        render();
      });
    }

    if (filtersBox) {
      filtersBox.addEventListener("click", function (event) {
        const chip = event.target.closest("[data-admin-status-chip]");
        if (!chip) return;
        activeStatus = chip.getAttribute("data-admin-status-chip") || "all";
        if (statusFilter) statusFilter.value = activeStatus;
        render();
      });
    }
  });
})();
