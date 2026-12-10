import { cargarProductos } from "./datos-productos.mjs";
import { configurarCarrito } from "./carrito.mjs";
import { configurarCatalogo, mostrarErrorCargaProductos } from "./catalogo.mjs";
import { configurarFormularioContacto, configurarFormularioNovedades } from "./formularios.mjs";
import { configurarEnlacesWhatsApp, configurarBusqueda } from "./sitio.mjs";

document.addEventListener("DOMContentLoaded", async () => {
  configurarEnlacesWhatsApp();
  configurarFormularioNovedades();
  configurarFormularioContacto();
  configurarBusqueda();

  try {
    const products = await cargarProductos();
    configurarCarrito(products);
    configurarCatalogo(products);
  } catch (error) {
    console.error("Error al iniciar el catálogo.", error);
    mostrarErrorCargaProductos();
  }
});
