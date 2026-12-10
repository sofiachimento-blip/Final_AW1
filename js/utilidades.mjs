export const NUMERO_WHATSAPP = "5493510000000";

export function normalizarTexto(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function crearEnlaceWhatsApp(message) {
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function formatearPrecio(value) {
  return `$${value.toLocaleString("es-AR")}`;
}
