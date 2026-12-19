(() => {
  "use strict";

  const promoList = Array.isArray(window.PROMOCOES) ? window.PROMOCOES : [];
  const grid = document.querySelector("#product-grid");
  const emptyState = document.querySelector("#empty-state");
  const searchInput = document.querySelector("#offer-search");
  const sortSelect = document.querySelector("#offer-sort");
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

  function normalizeText(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
  }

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
    return promo.status === "publicada" && start && end && start <= end && start <= today && today <= end;
  }

  function isValidPromo(promo) {
    return promo
      && typeof promo.nome === "string"
      && promo.nome.trim().length > 0
      && typeof promo.categoria === "string"
      && Object.hasOwn(categoryNames, promo.categoria)
      && typeof promo.unidade === "string"
      && promo.unidade.trim().length > 0
      && typeof promo.imagem === "string"
      && (promo.marca === null || typeof promo.marca === "string")
      && (promo.disponibilidade === undefined || typeof promo.disponibilidade === "string")
      && Number.isFinite(promo.precoPromocional)
      && promo.precoPromocional >= 0
      && (promo.precoAnterior === null || (Number.isFinite(promo.precoAnterior) && promo.precoAnterior >= 0))
      && Boolean(parseDate(promo.dataInicial))
      && Boolean(parseDate(promo.dataFinal))
      && (promo.status === "publicada" || promo.status === "rascunho");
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
    image.decoding = "async";
    image.sizes = "(max-width: 640px) 50vw, (max-width: 900px) 50vw, 25vw";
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
    const brand = document.createElement("span");
    brand.className = "product-brand";
    brand.textContent = promo.marca ? `Marca: ${promo.marca}` : "";
    brand.hidden = !promo.marca;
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

    const availability = document.createElement("p");
    availability.className = "offer-availability";
    availability.textContent = promo.disponibilidade || "Disponibilidade a confirmar";

    details.append(category, name, brand, oldPrice, priceLine, availability, expiry);
    card.append(imageWrap, details);
    return card;
  }

  function renderPromos() {
    const query = searchInput.value.trim();
    const visiblePromos = promoList
      .filter(isValidPromo)
      .filter(isActive)
      .filter((promo) => activeCategory === "todas" || promo.categoria === activeCategory)
      .filter((promo) => normalizeText(`${promo.nome} ${promo.marca || ""}`).includes(normalizeText(query)))
      .sort((a, b) => {
        if (sortSelect.value === "menor") return a.precoPromocional - b.precoPromocional;
        if (sortSelect.value === "maior") return b.precoPromocional - a.precoPromocional;
        return parseDate(b.dataInicial) - parseDate(a.dataInicial);
      });

    grid.replaceChildren(...visiblePromos.map(createProductCard));
    emptyState.hidden = visiblePromos.length > 0;
    document.querySelector("#offer-results").textContent = visiblePromos.length
      ? `${visiblePromos.length} ${visiblePromos.length === 1 ? "oferta demonstrativa encontrada" : "ofertas demonstrativas encontradas"}.`
      : "Nenhuma oferta demonstrativa encontrada.";
  }

  const aboutImage = document.querySelector(".about-image");
  aboutImage.addEventListener("error", () => {
    aboutImage.closest(".about-image-wrap").classList.add("image-unavailable");
  }, { once: true });

  document.querySelectorAll(".category-photo").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      image.closest(".category-card").classList.add("image-unavailable");
    }, { once: true });
  });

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
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelector("#ofertas").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  searchInput.addEventListener("input", renderPromos);
  sortSelect.addEventListener("change", renderPromos);
  document.querySelector("#clear-filters").addEventListener("click", () => {
    activeCategory = "todas";
    searchInput.value = "";
    sortSelect.value = "recentes";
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
  nav.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      nav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
      menuToggle.focus();
    }
  });

  const contact = window.DUOWEB_CONTACT || {};
  const proposalLink = document.querySelector("#proposal-link");
  const contactPending = document.querySelector("#contact-pending");
  const contactNote = document.querySelector("#contact-channel-note");
  const store = window.DADOS_LOJA || {};
  const storeAddress = document.querySelector("#store-address");
  const routeLink = document.querySelector("#store-route");
  const pendingLocationText = document.querySelector(".location-pending");
  const storeHours = document.querySelector("#store-hours");
  const storeChannels = document.querySelector("#store-channels");
  const paymentList = document.querySelector("#payment-list");
  const serviceList = document.querySelector("#service-list");
  const storeSocial = document.querySelector("#store-social");

  const addressParts = [store.enderecoCompleto, store.bairro, store.pontoReferencia].filter((value) => typeof value === "string" && value.trim());
  if (addressParts.length) {
    storeAddress.querySelector("span").textContent = addressParts.join(" · ");
  }
  if (typeof store.linkLocalizacao === "string" && /^https?:\/\//.test(store.linkLocalizacao)) {
    routeLink.href = store.linkLocalizacao;
    routeLink.hidden = false;
    pendingLocationText.hidden = true;
  }

  if (store.horarios && typeof store.horarios === "object") {
    const rows = Object.entries(store.horarios).map(([day, schedule]) => {
      const hasData = typeof schedule === "object" && (schedule.abertura || schedule.fechamento);
      const label = schedule && schedule.fechado
        ? "Fechado"
        : hasData
          ? `${schedule.abertura || "A confirmar"} — ${schedule.fechamento || "A confirmar"}${schedule.intervalo ? ` · intervalo ${schedule.intervalo}` : ""}`
          : "A confirmar";
      return `<div><span>${day}</span><strong>${label}</strong></div>`;
    });
    const holidays = typeof store.feriados === "string" && store.feriados.trim()
      ? `<p>Feriados: ${store.feriados}</p>`
      : "<p>Feriados: a confirmar com o estabelecimento.</p>";
    storeHours.innerHTML = rows.join("") + holidays;
  }

  const channelParts = [];
  if (typeof store.telefone === "string" && store.telefone.trim()) {
    const digits = store.telefone.replace(/\D/g, "");
    channelParts.push(`<a href="tel:+${digits}" aria-label="Ligar para o Comercial Narcizo">Telefone: ${store.telefone}</a>`);
  }
  if (typeof store.whatsapp === "string" && store.whatsapp.replace(/\D/g, "").length >= 11) {
    const digits = store.whatsapp.replace(/\D/g, "");
    channelParts.push(`<a href="https://wa.me/${digits}?text=${encodeURIComponent("Olá! Gostaria de informações sobre o supermercado.")}" target="_blank" rel="noopener noreferrer">WhatsApp da loja</a>`);
  }
  storeChannels.innerHTML = channelParts.length
    ? `<strong>Contato da loja</strong>${channelParts.join("")}`
    : "<strong>Contato da loja</strong><span>A confirmar</span>";

  paymentList.textContent = Array.isArray(store.formasPagamento) && store.formasPagamento.length
    ? store.formasPagamento.join(" · ")
    : "A confirmar";
  serviceList.textContent = Array.isArray(store.servicos) && store.servicos.length
    ? store.servicos.join(" · ")
    : "A confirmar";

  if (store.redesSociais && typeof store.redesSociais === "object") {
    const socialLinks = [];
    if (/^https?:\/\//.test(store.redesSociais.instagram || "")) {
      socialLinks.push(`<a href="${store.redesSociais.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a>`);
    }
    if (/^https?:\/\//.test(store.redesSociais.facebook || "")) {
      socialLinks.push(`<a href="${store.redesSociais.facebook}" target="_blank" rel="noopener noreferrer">Facebook</a>`);
    }
    if (socialLinks.length) {
      storeSocial.hidden = false;
      storeSocial.innerHTML = `<strong>Redes sociais</strong>${socialLinks.join("")}`;
    }
  }

  const offersUpdate = document.querySelector("#offers-update");
  if (offersUpdate) {
    const updated = typeof store.ultimaAtualizacaoOfertas === "string" ? store.ultimaAtualizacaoOfertas.trim() : "";
    offersUpdate.textContent = updated
      ? `Última atualização das ofertas: ${updated}.`
      : "Última atualização das ofertas: a confirmar com o estabelecimento.";
  }
  const whatsapp = typeof contact.whatsapp === "string" ? contact.whatsapp.replace(/\D/g, "") : "";
  const email = typeof contact.email === "string" ? contact.email.trim() : "";
  if (whatsapp.length >= 11 && whatsapp.length <= 15) {
    const message = encodeURIComponent("Olá! Gostaria de conversar sobre uma proposta de site para minha empresa.");
    proposalLink.href = `https://wa.me/${whatsapp}?text=${message}`;
    proposalLink.target = "_blank";
    proposalLink.rel = "noopener noreferrer";
    proposalLink.setAttribute("aria-label", "Solicitar proposta à DuoWeb pelo WhatsApp");
    proposalLink.querySelector("span").insertAdjacentText("beforebegin", " pelo WhatsApp ");
    proposalLink.hidden = false;
    contactPending.hidden = true;
    contactNote.hidden = false;
  } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const subject = encodeURIComponent("Pedido de proposta de site");
    const body = encodeURIComponent("Olá! Gostaria de conversar sobre uma proposta de site para minha empresa.");
    proposalLink.href = `mailto:${email}?subject=${subject}&body=${body}`;
    proposalLink.setAttribute("aria-label", "Solicitar proposta à DuoWeb por e-mail");
    proposalLink.querySelector("span").insertAdjacentText("beforebegin", " por e-mail ");
    proposalLink.hidden = false;
    contactPending.hidden = true;
    contactNote.hidden = false;
  }

  document.querySelector("#current-year").textContent = new Date().getFullYear();
  renderPromos();
})();
