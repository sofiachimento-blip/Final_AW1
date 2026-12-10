export const WHATSAPP_NUMBER = "5493510000000";

export function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function buildWhatsAppLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(value) {
  return `$${value.toLocaleString("es-AR")}`;
}
