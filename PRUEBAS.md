# Lista de pruebas

Repásala después de cada cambio. Hazla con datos de prueba: si ya tienes datos reales, copia antes un respaldo.

## Productos e inventario
- [ ] Crear una categoría y agregarle un producto.
- [ ] Crear una categoría con apóstrofo, como HERSHEY'S: su botón filtra bien en Productos y Venta.
- [ ] Editar el precio de un producto y ver el cambio en Venta.
- [ ] Ajustar existencias en Inventario: sumar 5 y restar 2.

## Caja y venta
- [ ] Sin turno abierto, la app no deja cobrar.
- [ ] Abrir turno con $100 y registrar una entrada de $50.
- [ ] Bebida preparada: pregunta tamaño, luego azúcar, luego jelly. Fresa grande con jelly = $70.
- [ ] Hawaiana: pregunta con o sin picante.
- [ ] Cobrar en efectivo: el cambio es correcto. Si el efectivo no alcanza, no deja cobrar.
- [ ] Cobrar con tarjeta.
- [ ] Si aparece "La venta no se guardó", la venta no quedó registrada y el ticket sigue abierto. (Solo sale si el navegador no puede guardar.)
- [ ] Buscar "fresa": aparecen los productos de todas las categorías.
- [ ] Guardar un ticket, cobrar otro y luego abrir el guardado desde **Abiertos**: conserva productos, cliente y descuento.
- [ ] Imprimir ticket desde el cobro y desde Historial.

## Clientes y lealtad
- [ ] Cliente con 2 sellos: al asignarlo se aplica 10% de descuento.
- [ ] Cliente con 5 sellos: permite elegir una bebida gratis.
- [ ] Cliente con 9 sellos: permite elegir una marquesita gratis.
- [ ] Elegir un regalo y luego tocar **Quitar** al cliente: el regalo sale del ticket y lo demás se queda.
- [ ] Al cobrar, se le suma una visita.
- [ ] El botón de WhatsApp abre el mensaje con "Marquesitas TALA".
- [ ] Con la tarjeta digital conectada: cobrar a un cliente y ver su tarjeta actualizada en el celular.
- [ ] Registrarse desde el celular: el cliente aparece en Clientes.
- [ ] Cobrar sin internet y reconectar: la visita se envía sola.

## Historial, reportes y cierre
- [ ] Reembolsar una venta: regresan las existencias y se quita la visita.
- [ ] La venta reembolsada no cuenta en las ventas netas de Reportes.
- [ ] Cerrar turno: la diferencia entre lo esperado y lo contado es correcta.
- [ ] Reportes → **Exportar a Excel**: el archivo abre con acentos correctos.

## Datos
- [ ] Cerrar y volver a abrir la app: todo sigue ahí.
- [ ] Copiar respaldo, cambiar algo y restaurar: todo vuelve a como estaba.
- [ ] Cerrar turno: aparece un archivo `respaldo-tala-...json` en Descargas.
- [ ] **Ajustes → Restaurar respaldo**: elegir ese archivo muestra cuántos productos, ventas y clientes trae, y los recupera.
- [ ] **Caja → Copias automáticas**: aparece la copia de hoy.

## Diseño
- [ ] Se ve bien en la tablet y en el celular, en modo claro y en modo oscuro.

## Varios equipos

- [ ] Cobrar en la caja: el pedido llega a cocina en unos segundos.
- [ ] Tocar Listo en cocina: la caja recibe el aviso.
- [ ] **Enviar a cocina** sin cobrar: llega a cocina y en Venta queda en "Por cobrar" como "En cocina".
- [ ] Tocar Listo en cocina: en "Por cobrar" cambia a "Listo". Al abrirlo y cobrarlo no se manda otra vez.
- [ ] Agregar algo a un pedido ya enviado y volver a enviarlo: a cocina llega solo lo nuevo.
- [ ] Cambiar un precio en la computadora: cambia en la caja.
- [ ] Cobrar sin internet y reconectar: la venta aparece en la computadora una sola vez.
- [ ] Abrir la app sin internet desde su ícono.

## Cuenta dividida, gastos y ajustes

- [ ] Cobrar → **Dividir cuenta**: partes iguales, por producto y por monto suman siempre el total.
- [ ] Una parte en efectivo y otra con tarjeta: el turno solo suma el efectivo.
- [ ] Con una parte ya cobrada, tocar fuera de la ventana no la cierra; cancelar dice cuánto devolver.
- [ ] **Reportes → Gastos y ganancia**: ventas menos gastos da la ganancia del mes.
- [ ] En la tablet de Caja no aparece Reportes y el historial solo muestra los días permitidos.
- [ ] Con PIN guardado, la tablet lo pide en Ajustes y en Conexión.
- [ ] **Escanear tarjeta** encuentra al cliente (tablet Android).
- [ ] **Ajustes → Imprimir prueba** sale completo en la impresora térmica.

## Pedidos por internet e impresora

- [ ] Sin turno, la página dice **Cerrado**; al abrir turno, **Abierto** (puede tardar unos segundos).
- [ ] Un pedido suena en la caja y aparece en **Pedidos** con el mismo total que vio el cliente.
- [ ] **Confirmar por WhatsApp** abre el chat del negocio con el pedido escrito.
- [ ] Al aceptarlo llega a cocina; con **Listo**, el cliente lo ve en su página.
- [ ] Con transferencia, la CLABE aparece solo después de aceptar.
- [ ] **Entregar y cobrar** abre el cobro con la forma de pago elegida.
- [ ] **Imprimir prueba** en la térmica: acentos, logo y código QR completos.

## Bebidas

- [ ] Cada bebida sale una sola vez y pregunta chico o grande.
- [ ] **Mezcla de dos sabores** pide dos sabores distintos y cuesta lo mismo que una bebida normal.
- [ ] La página no muestra embotelladas; en **Ajustes → Categorías que se ven en la página** se pueden volver a mostrar.

## Qué hay hoy

- [ ] En **Inventario → Qué hay hoy**, al apagar un jelly deja de salir en la caja y en la página.
- [ ] Un topping, ingrediente o bebida apagado no se puede pedir; al prenderlo vuelve.
- [ ] Si algo se apaga mientras un cliente arma su pedido, la página lo quita y le avisa.

## Bienvenida de la página

- [ ] Al abrir la página salen solo el logo y el nombre en grande, suben a su lugar y el menú aparece con un desenfoque suave; al tocar se salta.
- [ ] La página abre siempre desde arriba, aunque se recargue estando en Bebidas.
- [ ] Con un pedido en curso, la página abre directo en ese pedido.

## Horario, avisos y días especiales

- [ ] La página dice solo **Abierto** o **Cerrado**, cuándo abre y el horario de la semana.
- [ ] En **Pedidos → Avisos y días especiales** se guarda un aviso y sale en la página.
- [ ] Un día marcado como "No abrimos" sale en la página y la próxima apertura lo salta.
