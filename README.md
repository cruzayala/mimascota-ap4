# MiMascota · AP4 Conectividad y modo offline

**Universidad Abierta para Adultos (UAPA)** · Programación de Dispositivos Móviles · Semana IV
**Estudiante:** Máximo Junior Pérez Morel · Matrícula 100073842

▶ **Video AP4:** https://cruzayala.github.io/mimascota-ap4/

MiMascota ahora detecta si hay internet y sigue funcionando sin conexión. Usa **@capacitor/network** para saber el estado de la red en tiempo real y **@ionic/storage** para guardar los cambios en el teléfono; al reconectar, envía la cola de cambios al servidor de forma automática. La app está hecha con **Ionic 9 + Angular 22 + Capacitor 7** y se probó en el emulador de Android Studio (Pixel 7, Android 15).

| En línea | Sin conexión (modo avión) | Cola guardada | Sincronizado |
|---|---|---|---|
| <img src="entrega/documentacion/capturas/en_linea.png" width="190"> | <img src="entrega/documentacion/capturas/sin_conexion.png" width="190"> | <img src="entrega/documentacion/capturas/cola_pendiente.png" width="190"> | <img src="entrega/documentacion/capturas/sincronizacion.png" width="190"> |

## Entregables

| Carpeta / archivo | Contenido |
|---|---|
| [`entrega/detector_red`](entrega/detector_red) | `network.service.ts` con `Network.getStatus()` y `Network.addListener('networkStatusChange', ...)`, la franja «En línea / Sin conexión» y capturas con y sin conexión. |
| [`entrega/modo_offline`](entrega/modo_offline) | Guardado local con `@ionic/storage`, mensaje «Estás sin conexión, tus datos se guardarán localmente», cola y sincronización automática, con capturas. |
| [`entrega/documentacion`](entrega/documentacion) | Diagrama de flujo, decisiones de diseño, errores encontrados y cómo se resolvieron. |
| [`entrega/AP4_Perez_Maximo.mp4`](entrega/AP4_Perez_Maximo.mp4) | Video de demostración (3 min). [Verlo en el navegador](https://cruzayala.github.io/mimascota-ap4/). |
| [`entrega/AT4_Perez_Maximo.pdf`](entrega/AT4_Perez_Maximo.pdf) | AT4: comparación WiFi, Bluetooth/BLE, NFC y 5G, y cuál conviene a MiMascota. |
| [`app`](app) | Código completo de la app (Ionic + Angular + proyecto Android de Capacitor). |

## Ejecutar en Android

Requisitos: Node 20 o 22 y Android Studio con el SDK 35.

```bash
cd app
npm install
npm run build
npx cap sync android
npx cap run android      # o abrir app/android en Android Studio y pulsar Run
```

Para probar el modo offline, activa el modo avión en el emulador, agrega una mascota o una vacuna y luego quita el modo avión: la app sincroniza sola.
