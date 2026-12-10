export async function cargarProductos() {
  const response = await fetch(new URL("../data/products.json", import.meta.url));
  if (!response.ok) {
    throw new Error(`No se pudieron cargar los productos (${response.status}).`);
  }

  const products = await response.json();
  if (!Array.isArray(products)) {
    throw new Error("El archivo de productos debe contener una lista.");
  }

  return products;
}
