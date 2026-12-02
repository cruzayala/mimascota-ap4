# MiMascota

App móvil hecha con **Ionic 9 + Angular 22 + Capacitor 7** para la asignatura Programación de Dispositivos Móviles (UAPA), Semana IV, AP4.

MiMascota reúne las vacunas, la medicación y los resultados de laboratorio de tus mascotas, y sigue funcionando sin internet.

## Qué incluye
- **Detector de red** (`src/app/services/network.service.ts`): `Network.getStatus()` al abrir y `Network.addListener('networkStatusChange', ...)` para los cambios en tiempo real. Franja «En línea / Sin conexión» en todas las pantallas.
- **Modo offline** (`almacen.service.ts`, `mascotas.service.ts`, `sync.service.ts`): cada cambio se guarda con `@ionic/storage` y entra en una cola.
- **Sincronización automática** al reconectar: la cola se envía en orden a `https://jsonplaceholder.typicode.com/posts` y cada cambio confirmado (HTTP 201) pasa al historial. Pantalla **Sincronización** para ver el estado.
- Permiso `ACCESS_NETWORK_STATE` en `android/app/src/main/AndroidManifest.xml`.

## Ejecutar
```bash
npm install
npm run build
npx cap sync android
npx cap run android
```

## Autor
Máximo Junior Pérez Morel · Matrícula 100073842
