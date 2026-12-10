import { buildWhatsAppLink } from "./utils.mjs";

export function setupGeneralWhatsAppLinks() {
  const link = buildWhatsAppLink("Hola! Me gustaría hacer una consulta sobre sus productos.");
  ["whatsapp-float", "contact-whatsapp-link"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.href = link;
  });
}

export function setupSearch() {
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
