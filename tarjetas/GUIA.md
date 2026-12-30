# Tarjeta digital: puesta en marcha

Hay dos partes. Con la **parte 1** tus clientes ya se registran y ven su tarjeta en una página web, en Android y en iPhone. Con la **parte 2** aparece el botón para guardarla en Google Wallet.

Hazlo desde una computadora, con la cuenta de Google del negocio. Conviene que sea una cuenta que no vayas a perder: ahí vivirán los datos de tus clientes. Los nombres de algunos botones pueden cambiar un poco.

## Parte 1 · Registro y tarjeta en la web

1. Entra a **script.google.com** y crea un **Nuevo proyecto**. Ponle de nombre "Tarjetas TALA".
2. Borra lo que aparece en el editor. Abre `tarjetas/Codigo.gs` con el Bloc de notas, copia **todo** y pégalo ahí. Guarda.
3. Arriba, elige la función **configurar** y toca **Ejecutar**.
4. Google pedirá permisos. Como el programa es tuyo y no está revisado por Google, puede salir "Google no verificó esta app": entra en **Configuración avanzada** y continúa. Acéptalo solo porque es el código que tú pegaste.
5. Abajo, en el registro, aparece la **clave de conexión para la caja**. Cópiala. No la compartas: con ella se pueden ver tus clientes.
6. Toca **Implementar → Nueva implementación → Aplicación web**. Pon:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
7. Copia la dirección que termina en `/exec`.
8. En la caja: **Clientes → Conexión**. Pega la dirección y la clave, elige **Caja** y toca **Conectar**.

**Prueba:** abre la dirección `/exec` en tu celular, regístrate y revisa que apareces en Clientes. Tarda hasta 2 minutos, o toca "Guardar y sincronizar".

Si una página de Google sale con error en una computadora con varias cuentas abiertas, pruébala en una ventana privada.

## Parte 2 · Google Wallet

1. **Cuenta de emisor.** Entra a **pay.google.com/business/console** con la misma cuenta, registra el nombre del negocio y abre **Google Wallet API**. Copia tu **número de emisor** (Issuer ID).
2. **Proyecto.** En **console.cloud.google.com** crea un proyecto, busca **Google Wallet API** y toca **Habilitar**.
3. **Cuenta de servicio.** En ese proyecto, crea una **cuenta de servicio** y copia su correo. Entra en ella, **Claves → Agregar clave → Crear clave nueva → JSON**. Se descarga un archivo.
4. **Permiso.** En la consola del paso 1, ve a **Usuarios → Invitar a un usuario**, pega el correo de la cuenta de servicio y elige **Desarrollador**.
5. **Conectar.** En script.google.com, dentro de tu proyecto: **Configuración del proyecto → Propiedades del script**. Agrega dos:
   - `EMISOR`: tu número de emisor
   - `CUENTA_GOOGLE`: todo el contenido del archivo JSON
6. Ejecuta otra vez **configurar**. Al final debe decir "Google Wallet: conectado".

El archivo JSON es como una contraseña. No lo mandes por chat ni correo, no me lo pegues a mí, y no lo dejes en la carpeta de la app.

**Modo de prueba.** Al principio la tarjeta dice "[TEST ONLY]" y puede que solo la guarden cuentas de prueba. Para abrirla a todos tus clientes, pide el **acceso de publicación** en la misma consola y espera la aprobación de Google.

## Uso diario

- Cobra con el cliente asignado, como siempre. La tarjeta se actualiza sola en unos segundos.
- Para dar la tarjeta a quien ya tienes registrado: **Clientes → Ver → Enviar tarjeta por WhatsApp**. El mensaje lleva su enlace.
- Para que se registren solos: **Conexión → Copiar enlace de registro**. En el navegador puedes convertirlo en código QR e imprimirlo para el mostrador.
- Sin internet se sigue cobrando. Los cambios se mandan cuando vuelve.
- Para usar varios equipos, sigue `INSTALAR.md`.
- La hoja "Marquesitas TALA · Clientes con tarjeta" es privada. No la edites a mano: la caja manda.
- Google avisa al celular como máximo 3 veces al día por tarjeta. La tarjeta se actualiza aunque no suene el aviso.

## Si cambias el código después

Pega la nueva versión, guarda, ejecuta **configurar** y ve a **Implementar → Administrar implementaciones → Editar → Versión nueva**. Así la dirección no cambia. Si te saltas la versión nueva, las tarjetas siguen usando el código anterior.

En tu Google Drive verás `logo-tala.png` y once imágenes `sellos-tala`. No las borres: son el logo y los círculos de las tarjetas.
