import { PRODUCTS } from "./products-data.mjs";

const WHATSAPP_NUMBER = "5493510000000";

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function buildWhatsAppLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function formatPrice(value) {
  return `$${value.toLocaleString("es-AR")}`;
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("corcho_cart") || "[]");
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("corcho_cart", JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);
  item ? item.qty++ : cart.push({ id, qty: 1 });
  saveCart(cart);
}

function changeCartQuantity(id, change) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += change;
  const nextCart = item.qty > 0 ? cart : cart.filter((entry) => entry.id !== id);
  saveCart(nextCart);
}

function removeFromCart(id) {
  saveCart(getCart().filter((entry) => entry.id !== id));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
  document.querySelectorAll("#cart-count").forEach((badge) => {
    badge.textContent = getCartCount();
  });
}

function cartMessage() {
  const lines = getCart().map((item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return `- ${item.qty} x ${product.name} (${formatPrice(product.price * item.qty)})`;
  });
  const total = getCart().reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  return `Hola! Quisiera hacer este pedido:\n${lines.join("\n")}\nTotal: ${formatPrice(total)}`;
}

function createProductCard(product) {
  const article = document.createElement("article");
  article.className = "product-card";
  article.dataset.category = product.category;
  article.id = `product-${product.id}`;

  article.innerHTML = `
    <div class="product-media">
      ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="product-info">
      <h3 class="product-name">${product.name}</h3>
      <p class="product-description">${product.description}</p>
      <div class="product-footer">
        <span class="product-price">${formatPrice(product.price)}</span>
        <div class="product-actions">
          <a class="btn btn-whatsapp" target="_blank" rel="noopener">Pedir por WhatsApp</a>
          <button type="button" class="btn-cart">Agregar al carrito</button>
        </div>
      </div>
    </div>
  `;

  article.querySelector(".btn-whatsapp").href = buildWhatsAppLink(
    `Hola! Quisiera consultar por: ${product.name} (${formatPrice(product.price)})`
  );
  article.querySelector(".btn-cart").addEventListener("click", () => addToCart(product.id));
  return article;
}

function renderProducts(products, containerId = "product-grid") {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  products.forEach((product) => container.appendChild(createProductCard(product)));

  const emptyState = document.getElementById("empty-state");
  if (emptyState) {
    emptyState.hidden = products.length !== 0;
    emptyState.textContent = "Sin resultados";
  }
}

function showFeatured() {
  renderProducts(PRODUCTS.filter((product) => product.featured), "featured-products");
}

function setupFilterTabs() {
  const tabsContainer = document.getElementById("filter-tabs");
  if (!tabsContainer) return;

  tabsContainer.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", () => {
      tabsContainer.querySelectorAll(".filter-btn").forEach((tab) => {
        tab.classList.remove("active");
        tab.setAttribute("aria-selected", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-selected", "true");
      const products = button.dataset.category === "all"
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === button.dataset.category);
      renderProducts(products);
    });
  });
}

function applySearchFromURL() {
  const query = new URLSearchParams(location.search).get("q");
  if (!query) {
    renderProducts(PRODUCTS);
    return;
  }
  const term = normalize(query);
  const results = PRODUCTS.filter((product) =>
    normalize(`${product.name} ${product.description} ${product.category}`).includes(term)
  );
  renderProducts(results);
}

function setupGeneralWhatsAppLinks() {
  const link = buildWhatsAppLink("Hola! Me gustaría hacer una consulta sobre sus productos.");
  ["whatsapp-float", "contact-whatsapp-link"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.href = link;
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

    window.open(buildWhatsAppLink(`Hola! Soy ${name} (${email}).\n${message}`), "_blank", "noopener");
    feedback.textContent = "¡Gracias! Te redirigimos a WhatsApp para continuar la conversación.";
    feedback.classList.remove("form-feedback-error");
    form.reset();
  });
}

function setupSearch() {
  const toggleBtn = document.getElementById("search-toggle");
  const searchBar = document.getElementById("search-bar");
  const searchInput = document.getElementById("search-input");
  if (!toggleBtn || !searchBar || !searchInput) return;

  toggleBtn.addEventListener("click", () => {
    searchBar.hidden = !searchBar.hidden;
    if (!searchBar.hidden) searchInput.focus();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const query = searchInput.value.trim();
    if (query) {
      window.location.href = `products.html?q=${encodeURIComponent(query)}`;
    }
  });
}

function createCartPanel() {
  if (document.getElementById("cart-overlay")) return;
  const overlay = document.createElement("div");
  overlay.id = "cart-overlay";
  overlay.className = "cart-overlay";
  overlay.innerHTML = `
    <aside class="cart-panel" aria-label="Carrito de compras">
      <div class="cart-header">
        <h2>Tu carrito</h2>
        <button type="button" class="cart-close" aria-label="Cerrar carrito">×</button>
      </div>
      <div id="cart-items"></div>
      <div class="cart-total"><span>Total</span><span id="cart-total">$0</span></div>
      <a id="cart-whatsapp" class="btn btn-primary" target="_blank" rel="noopener">Finalizar pedido por WhatsApp</a>
    </aside>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector(".cart-close").addEventListener("click", closeCart);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeCart();
  });
  document.getElementById("cart-toggle")?.addEventListener("click", openCart);
  renderCart();
}

function openCart() {
  renderCart();
  document.getElementById("cart-overlay")?.classList.add("open");
}

function closeCart() {
  document.getElementById("cart-overlay")?.classList.remove("open");
}

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = "<p>El carrito está vacío.</p>";
  } else {
    container.innerHTML = cart.map((item) => {
      const product = PRODUCTS.find((entry) => entry.id === item.id);
      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}">
          <div>
            <h3>${product.name}</h3>
            <p>${formatPrice(product.price * item.qty)}</p>
          </div>
          <div class="cart-controls">
            <button type="button" data-cart-action="minus" data-product-id="${item.id}" aria-label="Restar">−</button>
            <span>${item.qty}</span>
            <button type="button" data-cart-action="plus" data-product-id="${item.id}" aria-label="Sumar">+</button>
          </div>
          <button type="button" class="cart-remove" data-cart-action="remove" data-product-id="${item.id}">Quitar</button>
        </div>
      `;
    }).join("");
  }

  container.querySelectorAll("[data-cart-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.productId;
      if (button.dataset.cartAction === "plus") changeCartQuantity(id, 1);
      if (button.dataset.cartAction === "minus") changeCartQuantity(id, -1);
      if (button.dataset.cartAction === "remove") removeFromCart(id);
    });
  });

  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  document.getElementById("cart-total").textContent = formatPrice(total);
  document.getElementById("cart-whatsapp").href = cart.length
    ? buildWhatsAppLink(cartMessage())
    : "#";
}

document.addEventListener("DOMContentLoaded", () => {
  showFeatured();
  if (document.getElementById("product-grid")) applySearchFromURL();
  setupFilterTabs();
  setupGeneralWhatsAppLinks();
  updateCartBadge();
  setupNewsletterForm();
  setupContactForm();
  setupSearch();
  createCartPanel();
});
