/**
 * script.js
 */

const WHATSAPP_NUMBER = "5493510000000";

function buildWhatsAppLink(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function createProductCard(producto) {
  const article = document.createElement("article");
  article.className = "producto-card";
  article.dataset.category = producto.category;
  article.id = `producto-${producto.id}`;

  article.innerHTML = `
    <div class="product-media">
      ${producto.tag ? `<span class="producto-tag">${producto.tag}</span>` : ""}
      <img src="${producto.image}" alt="${producto.name}">
    </div>
    <div class="product-info">
      <h3 class="product-name">${producto.name}</h3>
      <p class="product-description">${producto.description}</p>
      <div class="product-footer">
        <span class="product-price">${formatPrice(producto.price)}</span>
        <a class="btn btn-whatsapp" target="_blank" rel="noopener" data-product-id="${producto.id}">
          Pedir por WhatsApp
        </a>
      </div>
    </div>
  `;

  const orderLink = article.querySelector(".btn-whatsapp");
  const message = `Hola! Quisiera consultar por: ${producto.name} (${formatPrice(producto.price)})`;
  orderLink.href = buildWhatsAppLink(message);
  orderLink.addEventListener("click", () => incrementCartCount());

  return article;
}

function mostrarDestacados() {
  const container = document.getElementById("featured-products");
  if (!container) return;

  const featured = PRODUCTS.filter((producto) => producto.featured);
  featured.forEach((producto) => container.appendChild(createProductCard(producto)));
}

function mostrarGrillaTodo(filter = "all") {
  const container = document.getElementById("producto-grid");
  const emptyState = document.getElementById("empty-state");
  if (!container) return;

  container.innerHTML = "";

  const products = filter === "all"
    ? PRODUCTS
    : PRODUCTS.filter((producto) => producto.category === filter);

  products.forEach((producto) => container.appendChild(createProductCard(producto)));

  if (emptyState) {
    emptyState.hidden = products.length !== 0;
  }
}

function setupFilterTabs() {
  const tabsContainer = document.getElementById("filter-tabs");
  if (!tabsContainer) return;

  const buttons = tabsContainer.querySelectorAll(".filter-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-selected", "true");

      mostrarGrillaTodo(button.dataset.category);
    });
  });
}

function setupGeneralWhatsAppLinks() {
  const genericMessage = "Hola! Me gustaría hacer una consulta sobre sus productos.";
  const link = buildWhatsAppLink(genericMessage);

  const floatBtn = document.getElementById("whatsapp-float");
  if (floatBtn) floatBtn.href = link;

  const contactPageLink = document.getElementById("contact-whatsapp-link");
  if (contactPageLink) contactPageLink.href = link;
}

function getCartCount() {
  return Number(localStorage.getItem("corcho_cart_count") || 0);
}

function incrementCartCount() {
  const newCount = getCartCount() + 1;
  localStorage.setItem("corcho_cart_count", String(newCount));
  updateCartBadge();
}

function updateCartBadge() {
  document.querySelectorAll("#cart-count").forEach((badge) => {
    badge.textContent = getCartCount();
  });
}

function setupNewsletterForm() {
  const form = document.getElementById("newsletter-form");
  const feedback = document.getElementById("newsletter-feedback");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = document.getElementById("newsletter-email");

    if (!emailInput.checkValidity()) {
      feedback.textContent = "Por favor ingresá un correo electrónico válido.";
      feedback.classList.add("form-feedback-error");
      return;
    }

    feedback.textContent = "¡Gracias por sumarte! Vas a recibir novedades muy pronto.";
    feedback.classList.remove("form-feedback-error");
    form.reset();
  });
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      feedback.textContent = "Por favor completá todos los campos.";
      feedback.classList.add("form-feedback-error");
      return;
    }

    const whatsappMessage = `Hola! Soy ${name} (${email}).\n${message}`;
    window.open(buildWhatsAppLink(whatsappMessage), "_blank", "noopener");

    feedback.textContent = "¡Gracias! Te redirigimos a WhatsApp para continuar la conversación.";
    feedback.classList.remove("form-feedback-error");
    form.reset();
  });
}

function setupSearch() {
  const toggleBtn = document.getElementById("search-toggle");
  const searchBar = document.getElementById("search-bar");
  const searchInput = document.getElementById("search-input");
  if (!toggleBtn || !searchBar) return;

  toggleBtn.addEventListener("click", () => {
    searchBar.hidden = !searchBar.hidden;
    if (!searchBar.hidden) searchInput.focus();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;

    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    const match = PRODUCTS.find((product) =>
      product.name.toLowerCase().includes(query)
    );

    if (match) {
      window.location.href = `productos.html?highlight=${encodeURIComponent(match.id)}`;
    } else {
      window.location.href = "productos.html";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  mostrarDestacados();
  mostrarGrillaTodo();
  setupFilterTabs();
  setupGeneralWhatsAppLinks();
  updateCartBadge();
  setupNewsletterForm();
  setupContactForm();
  setupSearch();
});