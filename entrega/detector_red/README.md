# /detector_red · Detector de red en tiempo real

MiMascota usa `@capacitor/network` para saber si hay conexión y mostrarlo en todas las pantallas. Se probó en el emulador de Android Studio (Pixel 7, Android 15) activando y desactivando el modo avión desde el panel de ajustes rápidos.

## Archivos

| Archivo | Qué hace |
|---|---|
| `network.service.ts` | Lee el estado inicial con `Network.getStatus()` y escucha los cambios con `Network.addListener('networkStatusChange', ...)`. Expone `conectado` y `tipo` como signals. |
| `estado-red.component.ts` | Franja debajo de la barra superior: verde «En línea · WiFi» o ámbar «Sin conexión», con la cantidad de cambios sin enviar. Al tocarla abre la pantalla de Sincronización. |

## getStatus() y addListener()

- `Network.getStatus()` responde una sola vez con el estado actual. Se usa al abrir la app.
- `Network.addListener('networkStatusChange', ...)` avisa cada vez que la red cambia, sin tener que preguntar de nuevo. Con él la franja cambia al instante al activar el modo avión.

El callback del listener llega fuera de Angular, por eso se ejecuta dentro de `NgZone.run()` para que la pantalla se actualice.

## Permiso de Android

En `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<!-- Necesario para que @capacitor/network consulte el estado de la red -->
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

`ACCESS_NETWORK_STATE` permite leer si el teléfono está conectado y por qué tipo de red. No hace falta `ACCESS_WIFI_STATE` porque la app no necesita datos de la red WiFi (nombre, intensidad), solo saber si hay conexión.

## Capturas

| Con conexión (`en_linea.png`) | Sin conexión, modo avión (`sin_conexion.png`) |
|---|---|
| <img src="en_linea.png" width="260"> | <img src="sin_conexion.png" width="260"> |
