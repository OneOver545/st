/* Набор линейных иконок. Нарисованы под задачу, без сторонних библиотек. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  const paths = {
    phone: '<path d="M6.5 4.5h3l1.2 3-1.8 1.5a12 12 0 0 0 5.6 5.6l1.5-1.8 3 1.2v3c0 .8-.7 1.5-1.5 1.5C10.3 18.5 5.5 13.7 5 6c0-.8.7-1.5 1.5-1.5z"/>',
    whatsapp: '<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><path d="M9.2 8.3c.1 2.5 2 4.4 4.5 4.5l.8-1.2 1.7.9v1.2c0 .4-.4.8-.8.8-3.9 0-7-3.1-7-7 0-.4.4-.8.8-.8h1.2l.9 1.7-.8 1.2z"/>',
    cart: '<path d="M3.5 5h2l2.2 9.5h9.6l2.2-7H6.2"/><circle cx="9" cy="18.5" r="1.2"/><circle cx="17" cy="18.5" r="1.2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    filter: '<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h10M18 17h2"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    print: '<path d="M7 8V4h10v4M7 17H4V9h16v8h-3M7 14h10v6H7z"/>',
    pin: '<path d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z"/><circle cx="12" cy="11" r="2"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    mail: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    bottle: '<path d="M9 3h6v3l2 2v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8l2-2V3z"/><path d="M9 6h6M9 13h6"/>',
    spray: '<path d="M9 8h6v12H9zM9 8V5h6v3M7 5H4M7 3v4M15 5h3"/>',
    box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4V8z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
    roll: '<path d="M7 4h10v16H7z"/><circle cx="12" cy="8" r="2.5"/><path d="M10 15h4M10 18h4"/>',
    canister: '<path d="M8 3h7l3 4v14H6V7l2-4z"/><path d="M8 7V3M9 7h6M9 11h6v6H9z"/>',
    package: '<path d="M4 8l8-4 8 4v9l-8 4-8-4V8z"/><path d="M4 8l8 4 8-4M12 12v9M8 6l8 4"/>',
    bucket: '<path d="M5 8h14l-2 12H7L5 8z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M8 12h8"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 4v3h-7z"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/>',
    document: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="1"/><path d="M16 8V4H5v12h3"/>',
    info: '<circle cx="12" cy="12" r="8"/><path d="M12 10v6M12 7.5v.5"/>',
    warning: '<path d="M12 4l8 15H4L12 4z"/><path d="M12 9v5M12 17v.5"/>',
    grid: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>',
    list: '<path d="M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>'
  };

  H.icons = paths;

  H.icon = function (name, className) {
    const body = paths[name];
    if (!body) return "";
    return '<svg class="icon' + (className ? " " + className : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + "</svg>";
  };

  H.hydrateIcons = function (root) {
    const scope = root || document;
    scope.querySelectorAll("[data-icon]").forEach(function (el) {
      const name = el.getAttribute("data-icon");
      const svg = H.icon(name);
      if (svg) {
        el.innerHTML = svg;
        el.removeAttribute("data-icon");
      }
    });
  };
})();
