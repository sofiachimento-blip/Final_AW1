import { agregarAlCarrito } from "./carrito.mjs";
import { formatearPrecio, normalizarTexto, crearEnlaceWhatsApp } from "./utilidades.mjs";

function crearTarjetaProducto(product) {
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
        <span class="product-price">${formatearPrecio(product.price)}</span>
        <div class="product-actions">
          <a class="btn btn-whatsapp" target="_blank" rel="noopener">Pedir por WhatsApp</a>
          <button type="button" class="btn-cart">Agregar al carrito</button>
        </div>
      </div>
    </div>
  `;

  article.querySelector(".btn-whatsapp").href = crearEnlaceWhatsApp(
    `Hola! Quisiera consultar por: ${product.name} (${formatearPrecio(product.price)})`
  );
  article.querySelector(".btn-cart").addEventListener("click", () => agregarAlCarrito(product.id));
  return article;
}

function mostrarProductos(products, containerId = "product-grid") {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  products.forEach((product) => container.appendChild(crearTarjetaProducto(product)));

  const emptyState = document.getElementById("empty-state");
  if (emptyState) {
    emptyState.hidden = products.length !== 0;
    emptyState.textContent = "Sin resultados";
  }
}

function aplicarBusquedaDesdeURL(products) {
  const query = new URLSearchParams(location.search).get("q");
  if (!query) {
    mostrarProductos(products);
    return;
  }
  const term = normalizarTexto(query);
  const results = products.filter((product) =>
    normalizarTexto(`${product.name} ${product.description} ${product.category}`).includes(term)
  );
  mostrarProductos(results);
}

function configurarFiltros(products) {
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
      const filteredProducts = button.dataset.category === "all"
        ? products
        : products.filter((product) => product.category === button.dataset.category);
      mostrarProductos(filteredProducts);
    });
  });
}

export function mostrarErrorCargaProductos() {
  const message = "No se pudieron cargar los productos. Probá recargar la página.";
  ["product-grid", "featured-products"].forEach((id) => {
    const container = document.getElementById(id);
    if (container) container.textContent = message;
  });
}

export function configurarCatalogo(products) {
  mostrarProductos(products.filter((product) => product.featured), "featured-products");
  if (document.getElementById("product-grid")) aplicarBusquedaDesdeURL(products);
  configurarFiltros(products);
}
