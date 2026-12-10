import { buildWhatsAppLink, formatPrice } from "./utils.mjs";

let products = [];

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("corcho_cart") || "[]");
  } catch (error) {
    console.error("No se pudo leer el carrito guardado.", error);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("corcho_cart", JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

export function addToCart(id) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart(cart);
}

function changeCartQuantity(id, change) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += change;
  saveCart(item.qty > 0 ? cart : cart.filter((entry) => entry.id !== id));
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
    const product = products.find((entry) => entry.id === item.id);
    return `- ${item.qty} x ${product.name} (${formatPrice(product.price * item.qty)})`;
  });
  const total = getCart().reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  return `Hola! Quisiera hacer este pedido:\n${lines.join("\n")}\nTotal: ${formatPrice(total)}`;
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
      const product = products.find((entry) => entry.id === item.id);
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
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  document.getElementById("cart-total").textContent = formatPrice(total);
  document.getElementById("cart-whatsapp").href = cart.length
    ? buildWhatsAppLink(cartMessage())
    : "#";
}

export function setupCart(productList) {
  products = productList;
  updateCartBadge();
  createCartPanel();
}
