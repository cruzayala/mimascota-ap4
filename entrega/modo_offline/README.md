# /modo_offline · Guardado local y sincronización automática

Sin conexión, MiMascota sigue funcionando: cada cambio se guarda en el teléfono con `@ionic/storage` y se envía solo al servidor cuando vuelve la conexión.

## Archivos

| Archivo | Qué hace |
|---|---|
| `almacen.service.ts` | Envuelve `@ionic/storage` (`create`, `get`, `set`). En Android guarda en el almacenamiento interno de la app, así que los datos siguen ahí aunque se cierre. |
| `mascotas.service.ts` | Carga la lista guardada al abrir la app y la vuelve a guardar después de cada cambio. Cada cambio (mascota nueva, vacuna nueva o eliminada) se registra en la cola de sincronización. |
| `sync.service.ts` | La cola de cambios pendientes. Sin conexión los guarda y muestra «Estás sin conexión, tus datos se guardarán localmente». Al reconectar envía la cola en orden con `POST` y pasa cada cambio confirmado (HTTP 201) al historial. Si un envío falla, se detiene y lo pendiente se queda guardado. |
| `sincronizacion.page.ts` | Pantalla que muestra el estado de la red, los cambios guardados en el teléfono y los ya confirmados por el servidor. |

## Qué se guarda

| Clave en `@ionic/storage` | Contenido |
|---|---|
| `mascotas` | La lista completa de mascotas con sus vacunas. |
| `cola_sync` | Los cambios que todavía no llegan al servidor. |
| `historial_sync` | Los últimos 20 cambios confirmados por el servidor. |
| `ultima_sync` | La hora de la última sincronización. |

El servidor de prueba es `https://jsonplaceholder.typicode.com/posts`, una API pública que responde como un servidor real (HTTP 201 al crear), así que la sincronización hace peticiones de verdad por internet.

## Prueba en el emulador

1. Modo avión activado: la franja pasa a «Sin conexión» y aparece el mensaje (`mensaje_offline.png`).
2. Se agrega a Coco y se registra una vacuna a Luna: los dos cambios quedan guardados (`vacuna_offline.png`, `cola_pendiente.png`).
3. Se cierra la app y se vuelve a abrir sin internet: Coco sigue en la lista y la franja dice «2 cambios sin enviar» (`persistencia_tras_reiniciar.png`).
4. Se quita el modo avión: la app sincroniza sola y muestra «2 cambios sincronizados con la clínica»; los dos aparecen como confirmados con HTTP 201 (`sincronizacion.png`).

| Mensaje sin conexión | Cola guardada | Tras reabrir sin internet | Sincronización |
|---|---|---|---|
| <img src="mensaje_offline.png" width="190"> | <img src="cola_pendiente.png" width="190"> | <img src="persistencia_tras_reiniciar.png" width="190"> | <img src="sincronizacion.png" width="190"> |
