(() => {
  "use strict";

  const promoList = Array.isArray(window.PROMOCOES) ? window.PROMOCOES : [];
  const grid = document.querySelector("#product-grid");
  const emptyState = document.querySelector("#empty-state");
  const searchInput = document.querySelector("#offer-search");
  const categoryFilters = document.querySelector("#category-filters");
  let activeCategory = "todas";

  const categoryNames = {
    hortifruti: "Hortifruti",
    mercearia: "Mercearia",
    laticinios: "Laticínios",
    bebidas: "Bebidas",
    carnes: "Carnes",
    higiene: "Higiene pessoal",
    limpeza: "Limpeza"
  };

  function localDate(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
      ? date
      : null;
  }

  function isActive(promo) {
    const start = parseDate(promo.dataInicial);
    const end = parseDate(promo.dataFinal);
    const today = localDate();
    return promo.status === "publicada" && start && end && start <= today && today <= end;
  }

  function formatPrice(price) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price);
  }

  function formatDate(value) {
    return parseDate(value).toLocaleDateString("pt-BR");
  }

  function createProductCard(promo) {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image-wrap";
    const image = document.createElement("img");
    image.src = promo.imagem;
    image.alt = promo.nome;
    image.loading = "lazy";
    image.addEventListener("error", () => {
      image.hidden = true;
      imageWrap.classList.add("image-unavailable");
      imageWrap.setAttribute("aria-label", "Imagem ilustrativa indisponível");
    }, { once: true });

    const badge = document.createElement("span");
    badge.className = "offer-badge";
    badge.textContent = "OFERTA DEMO";
    imageWrap.append(image, badge);

    const details = document.createElement("div");
    details.className = "product-details";
    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = categoryNames[promo.categoria] || promo.categoria;
    const name = document.createElement("h3");
    name.textContent = promo.nome;
    const oldPrice = document.createElement("span");
    oldPrice.className = "old-price";
    oldPrice.textContent = promo.precoAnterior === null ? "" : formatPrice(promo.precoAnterior);
    oldPrice.hidden = promo.precoAnterior === null;
    const price = document.createElement("strong");
    price.className = "current-price";
    price.textContent = formatPrice(promo.precoPromocional);
    const unit = document.createElement("span");
    unit.className = "price-unit";
    unit.textContent = ` / ${promo.unidade}`;
    const priceLine = document.createElement("p");
    priceLine.className = "price-line";
    priceLine.append(price, unit);
    const expiry = document.createElement("p");
    expiry.className = "offer-expiry";
    expiry.textContent = `Exemplo válido até ${formatDate(promo.dataFinal)}`;

    details.append(category, name, oldPrice, priceLine, expiry);
    card.append(imageWrap, details);
    return card;
  }

  function renderPromos() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const visiblePromos = promoList
      .filter(isActive)
      .filter((promo) => activeCategory === "todas" || promo.categoria === activeCategory)
      .filter((promo) => promo.nome.toLocaleLowerCase("pt-BR").includes(query));

    grid.replaceChildren(...visiblePromos.map(createProductCard));
    emptyState.hidden = visiblePromos.length > 0;
  }

  const aboutImage = document.querySelector(".about-image");
  aboutImage.addEventListener("error", () => {
    aboutImage.closest(".about-image-wrap").classList.add("image-unavailable");
  }, { once: true });

  categoryFilters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    categoryFilters.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle("is-active", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderPromos();
  });

  document.querySelectorAll(".category-card").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      const filterButton = categoryFilters.querySelector(`[data-category="${activeCategory}"]`);
      categoryFilters.querySelectorAll(".filter-chip").forEach((chip) => {
        const selected = chip === filterButton;
        chip.classList.toggle("is-active", selected);
        chip.setAttribute("aria-pressed", String(selected));
      });
      renderPromos();
      document.querySelector("#ofertas").scrollIntoView({ behavior: "smooth" });
    });
  });

  searchInput.addEventListener("input", renderPromos);
  document.querySelector("#clear-filters").addEventListener("click", () => {
    activeCategory = "todas";
    searchInput.value = "";
    categoryFilters.querySelectorAll(".filter-chip").forEach((chip, index) => {
      chip.classList.toggle("is-active", index === 0);
      chip.setAttribute("aria-pressed", String(index === 0));
    });
    renderPromos();
    searchInput.focus();
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Abrir menu" : "Fechar menu");
    nav.classList.toggle("is-open", !expanded);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
    }
  });

  document.querySelector("#current-year").textContent = new Date().getFullYear();
  renderPromos();
})();
