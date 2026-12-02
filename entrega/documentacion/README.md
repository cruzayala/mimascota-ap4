# /documentacion · Módulo de conectividad de MiMascota

**Estudiante:** Máximo Junior Pérez Morel · Matrícula 100073842
**App:** MiMascota (Ionic 9 + Angular 22 + Capacitor 7), probada en el emulador de Android Studio (Pixel 7, Android 15).

## Diagrama de flujo

![Flujo: detección → guardado local → sincronización](diagrama_flujo.png)

## Decisiones de diseño

**Una sola fuente para el estado de la red.** Toda la app consulta la conexión en `NetworkService`, que combina `Network.getStatus()` (el estado al abrir la app) con `Network.addListener('networkStatusChange', ...)` (los cambios en tiempo real). El estado se guarda en signals de Angular, así que la franja «En línea / Sin conexión» de cada pantalla, el contador de cambios y la pantalla de Sincronización se actualizan solos, sin código repetido en cada página.

**Offline primero: guardar siempre en el teléfono.** Cada cambio se guarda primero en `@ionic/storage` y después se intenta enviar. Así da igual si hay conexión o no: el usuario nunca pierde lo que registró, y si cierra la app sin internet, al volver a abrirla los datos siguen ahí. Se eligió `@ionic/storage` en lugar de `localStorage` porque trabaja de forma asíncrona, guarda objetos completos y en Android usa el almacenamiento interno de la app.

**Una cola de cambios en orden.** Los cambios no se guardan como «la lista final», sino como una cola de acciones (mascota nueva, vacuna nueva, vacuna eliminada) con fecha y hora. Al reconectar se envían en el mismo orden en que se hicieron, y cada uno sale de la cola solo cuando el servidor responde HTTP 201. Si un envío falla, la sincronización se detiene y lo pendiente se queda guardado para el siguiente intento. Si el usuario toca «Deshacer» sobre una eliminación que aún no se envió, basta con quitarla de la cola.

**El usuario siempre sabe qué pasa.** La franja de color indica el modo en todas las pantallas, al perder la conexión aparece «Estás sin conexión, tus datos se guardarán localmente», y al volver se muestra «Conexión restablecida» y después «2 cambios sincronizados con la clínica». La sincronización es automática: nadie tiene que acordarse de tocar un botón, aunque la pantalla de Sincronización también tiene «Sincronizar ahora».

## Código comentado

| Carpeta | Archivos |
|---|---|
| `/detector_red` | `network.service.ts`, `estado-red.component.ts` |
| `/modo_offline` | `almacen.service.ts`, `mascotas.service.ts`, `sync.service.ts`, `sincronizacion.page.ts` |

El proyecto completo (incluido el proyecto Android de Capacitor) está en la carpeta [`app`](../../app) de este repositorio: https://github.com/cruzayala/mimascota-ap4

## Capturas

| En línea | Sin conexión | Cola guardada | Sincronizado |
|---|---|---|---|
| <img src="capturas/en_linea.png" width="190"> | <img src="capturas/sin_conexion.png" width="190"> | <img src="capturas/cola_pendiente.png" width="190"> | <img src="capturas/sincronizacion.png" width="190"> |

## Errores encontrados y cómo se resolvieron

- **Aviso al compilar por `localforage`.** `@ionic/storage` usa la librería `localforage`, que no es un módulo ES, y Angular mostraba una advertencia en cada compilación. Se declaró en `allowedCommonJsDependencies` de `angular.json`; la compilación queda limpia.
- **La versión web no abre sin internet.** Al probar en el navegador, recargar la página sin conexión fallaba (`ERR_INTERNET_DISCONNECTED`), porque los archivos vienen de un servidor. En el APK los archivos están dentro de la app: se comprobó en el emulador cerrando y abriendo la app en modo avión, y abre con los datos guardados.
- **Dos avisos de red al reconectar.** Al quitar el modo avión, Android conecta primero los datos móviles y luego el WiFi, así que el listener recibe dos cambios seguidos. `NetworkService` solo avisa cuando el estado pasa de «sin conexión» a «con conexión» (no cuando cambia el tipo de red), y `SyncService` revisa si ya hay una sincronización en curso antes de empezar. Así la cola no se envía dos veces.
