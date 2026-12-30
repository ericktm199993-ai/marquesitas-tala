# Marquesitas TALA · Punto de venta

Para abrirlo: doble clic en `index.html`. No separes ese archivo de las carpetas `css` y `js`.

## Tus datos

- Los productos, ventas y clientes se guardan en el navegador, no en esta carpeta.
- Esta versión empieza vacía. Para traer tus datos: en la app que usas hoy, **Ajustes → Copiar respaldo**; en esta, **Ajustes → Restaurar respaldo**.
- Restaurar **reemplaza** lo que haya en esta versión.
- Si conectas los equipos (`INSTALAR.md`), todos comparten los mismos datos. Sin conectar, cada navegador guarda lo suyo. Si mueves la carpeta, haz antes un respaldo.

## Respaldos

- **Archivo al cerrar turno:** la app descarga `respaldo-tala-fecha-hora.json` en Descargas. Es el que sirve si se borra el navegador o falla el equipo: guárdalo también fuera de ese dispositivo.
- **Copias automáticas:** una por cada día con cambios, últimos 14, dentro del navegador. Sirven para deshacer errores. Si se borra el navegador, se pierden.
- También se guarda una copia antes de restaurar y antes de conectar un equipo.
- Para recuperar: **Ajustes → Copias automáticas**, o **Ajustes → Restaurar respaldo** y eliges el archivo.
- El archivo contiene nombres y teléfonos de tus clientes. No lo compartas.

## Qué hay en cada archivo

| Archivo | Contenido |
|---|---|
| `index.html` | Página principal, carga todo lo demás |
| `css/estilos.css` | Colores, tipografía y diseño |
| `js/01-logo.js` | Logo |
| `js/02-datos.js` | Lectura y guardado de datos, productos de ejemplo |
| `js/03-utilidades.js` | Formato de dinero y fechas, avisos y ventanas |
| `js/04-navegacion.js` | Menú e íconos |
| `js/05-venta.js` | Venta: buscador, tamaño, azúcar, jelly, picante, tickets abiertos y cobro |
| `js/06-productos.js` | Alta, edición y borrado de productos |
| `js/07-ajustes.js` | Ajustes: negocio, ticket, impresora, CLABE, Google Maps, permisos y PIN |
| `js/08-inventario.js` | Qué hay hoy (jellys, toppings, ingredientes) y existencias |
| `js/09-historial.js` | Ventas anteriores, reembolsos e impresión del ticket |
| `js/10-reportes.js` | Reportes y exportación a Excel |
| `js/11-caja.js` | Turnos y movimientos de efectivo |
| `js/12-migraciones.js` | Una ficha por bebida (chico y grande) y sabores de la mezcla |
| `js/13-clientes.js` | Clientes, tarjeta de lealtad y WhatsApp |
| `js/14-respaldo.js` | Copias automáticas, archivo de respaldo y restauración |
| `js/15-categorias.js` | Categorías |
| `js/16-tarjeta-digital.js` | Conexión con el sistema de tarjetas digitales |
| `js/17-sincronizacion.js` | Sincronización entre equipos y ventana de conexión |
| `js/18-cocina.js` | Pantalla de cocina |
| `js/19-app.js`, `sw.js`, `manifest.webmanifest` | App instalable, uso sin internet y actualizaciones |
| `js/20-qr.js` | Códigos QR y lectura de la tarjeta con la cámara |
| `js/21-ganancias.js` | Gastos y ganancia real |
| `js/22-dividir.js` | Dividir la cuenta |
| `js/23-pedidos.js` | Pedidos por internet: pantalla, menú publicado y ajustes |
| `js/24-impresora.js` | Impresión directa en la térmica |
| `js/25-inicio.js` | Arranque de la app |
| `pedir/` | Página donde piden los clientes |
| `INSTALAR.md` | Pasos para poner la app en las tablets |
| `tarjetas/Codigo.gs` | Sistema de tarjetas: se pega en tu cuenta de Google |
| `tarjetas/GUIA.md` | Pasos para poner en marcha las tarjetas |
| `original/pos-tala.html` | Versión anterior en un solo archivo, sin los arreglos posteriores |
| `original/diseno-anterior/` | La app con el diseño café y naranja, antes del rediseño neutro |

Los archivos de `js` se cargan en el orden de su número. Ese orden importa.
