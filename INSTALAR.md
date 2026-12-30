# Poner la app en las tablets

Son tres partes y se hacen en este orden. Mientras tanto, sigue cobrando solo en la computadora.

## Parte 1 · Actualizar el código en Google

1. Copia todo el contenido de `tarjetas/Codigo.gs`, pégalo en tu proyecto de Google en lugar del anterior y guarda.
2. Ejecuta **configurar**. Si pide permisos otra vez, acéptalos. En tu Google Drive aparece una hoja nueva: "Datos de la app (no editar)".
3. **Implementar → Administrar implementaciones → lápiz → Nueva versión → Implementar**.

## Parte 2 · Darle dirección de internet

1. Crea una cuenta gratis en **github.com**.
2. Toca **+ → New repository**. Nombre: `marquesitas-tala`. Elige **Public** y créalo vacío.
3. Se suben los archivos de esta carpeta (Claude puede hacerlo con tu permiso; tú inicias sesión).
4. En **Settings → Pages**, elige la rama **main** y guarda. En unos minutos aparece la dirección.

El programa queda visible para cualquiera. Tus ventas, clientes y claves no se suben: viven en tus equipos y en tu cuenta de Google.

## Parte 3 · Conectar los equipos

**Primero la computadora, que tiene tus datos:**

1. Descarga un respaldo en **Ajustes → Descargar respaldo**.
2. Toca **Conexión** en el menú, elige **Consulta** y toca **Conectar**. Revisa que el resumen sea el de tus datos y continúa.
3. Espera a que el menú diga **Al día**.
4. **Conexión → Conectar otro equipo → Copiar código**. Mándatelo solo a ti.

**Después cada tablet:**

1. Abre la dirección de la app. En Android, con Chrome: menú **⋮ → Instalar app**. En iPad, con Safari: **Compartir → Agregar a inicio**.
2. Abre la app desde su ícono, toca **Conexión** en el menú y pega el código.
3. Elige **Caja** en la de pedidos y cobro, y **Cocina** en la otra. Toca **Conectar**.
4. En cocina, toca **Activar sonido** cada vez que abras la app.

**Prueba antes de vender:** cobra algo en la caja, mira que llegue a cocina, toca **Listo** y reembolsa la venta. Luego apaga el Wi‑Fi de la caja, cobra, préndelo y confirma que la venta aparece en la computadora.

## Cómo trabajan juntos

- **Caja** cobra, reembolsa y maneja los turnos. Solo puede haber una. Si conectas otra como Caja, la anterior deja de cobrar.
- **Cocina** solo ve los pedidos. No guarda clientes ni ventas.
- **Consulta** ve todo y cambia productos, precios, existencias y clientes.
- El pedido llega a cocina al cobrar. Para mandarlo antes: **Guardar → Guardar y enviar a cocina**. Si después cambia, a cocina llega solo la diferencia.
- Sin internet, la caja sigue cobrando, pero **los pedidos no llegan a cocina** hasta que vuelva.
- No edites a mano la hoja "Datos de la app".
- Si un equipo se llena, olvida sus ventas más antiguas. Siguen en la hoja de Google.

## Actualizaciones

Al publicar una versión nueva, cada equipo muestra **Hay una versión nueva → Actualizar**; cocina se actualiza sola. Los datos no se tocan. Quien publica debe cambiar `VERSION` en `sw.js`.

## Parte 4 · Pedidos por internet

1. Copia otra vez `tarjetas/Codigo.gs` a tu proyecto de Google, guarda y publica: **Implementar → Administrar implementaciones → lápiz → Nueva versión → Implementar**. No hace falta ejecutar **configurar**.
2. En la app, **Ajustes**: escribe tu CLABE en **Transferencias** (si la aceptas) y, en **Pedidos por internet**, tu WhatsApp y tu horario. Activa **Recibir pedidos por internet**.
3. Abre el turno en la tablet de Caja. La página se abre sola y se cierra al cerrar el turno, o si la tablet lleva unos 5 minutos sin conexión.
4. **Enlace y código de la página** da el enlace para tus redes y Google Maps.

Cada pedido queda en Google Drive, en "Datos de la app (no editar)", pestaña **Pedidos**. Contiene nombres y teléfonos: no la compartas.
