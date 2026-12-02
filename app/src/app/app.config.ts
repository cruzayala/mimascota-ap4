import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { IonicStorageModule } from '@ionic/storage-angular';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { routes } from './app.routes';
import { MascotasService } from './services/mascotas.service';
import { NetworkService } from './services/network.service';
import { SyncService } from './services/sync.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideIonicAngular({ mode: 'md' }),
    provideRouter(routes, withComponentInputBinding()),
    // @ionic/storage: persistencia local de las mascotas y de la cola de sincronización.
    importProvidersFrom(IonicStorageModule.forRoot({ name: 'mimascota' })),
    // Al arrancar: 1) datos guardados en el teléfono, 2) detector de red, 3) cola de sincronización.
    provideAppInitializer(async () => {
      const mascotas = inject(MascotasService);
      const red = inject(NetworkService);
      const sync = inject(SyncService);
      await mascotas.iniciar();
      await red.iniciar();
      await sync.iniciar();
    }),
  ],
};
