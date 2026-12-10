import { fetchProducts } from "./products-data.mjs";
import { setupCart } from "./cart.mjs";
import { setupCatalog, showProductLoadError } from "./catalog.mjs";
import { setupContactForm, setupNewsletterForm } from "./forms.mjs";
import { setupGeneralWhatsAppLinks, setupSearch } from "./site.mjs";

document.addEventListener("DOMContentLoaded", async () => {
  setupGeneralWhatsAppLinks();
  setupNewsletterForm();
  setupContactForm();
  setupSearch();

  try {
    const products = await fetchProducts();
    setupCart(products);
    setupCatalog(products);
  } catch (error) {
    console.error("Error al iniciar el catálogo.", error);
    showProductLoadError();
  }
});
