import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { NetworkService } from '../services/network.service';
import { SyncService } from '../services/sync.service';

/**
 * INDICADOR VISUAL DE RED
 * Franja debajo de la barra superior de cada pantalla:
 *  - Verde «En línea · WiFi» cuando hay conexión.
 *  - Ámbar «Sin conexión» cuando no la hay, con la cantidad de cambios guardados en el teléfono.
 * Se actualiza sola porque lee los signals de NetworkService y SyncService.
 */
@Component({
  selector: 'app-estado-red',
  standalone: true,
  imports: [IonIcon, IonSpinner, RouterLink],
  template: `
    <a class="estado-red" [class.offline]="!red.conectado()" routerLink="/sincronizacion" role="status" aria-live="polite">
      <ion-icon [name]="red.conectado() ? 'wifi' : 'cloud-offline-outline'"></ion-icon>
      <strong>{{ red.conectado() ? 'En línea' : 'Sin conexión' }}</strong>
      @if (red.conectado()) { <span class="tipo">· {{ red.nombreTipo() }}</span> }
      <span class="derecha">
        @if (sync.sincronizando()) {
          <ion-spinner name="dots"></ion-spinner> Sincronizando…
        } @else if (pendientes() > 0) {
          {{ pendientes() }} {{ pendientes() === 1 ? 'cambio sin enviar' : 'cambios sin enviar' }}
        } @else {
          Todo sincronizado
        }
      </span>
    </a>
  `,
})
export class EstadoRedComponent {
  readonly red = inject(NetworkService);
  readonly sync = inject(SyncService);
  readonly pendientes = computed(() => this.sync.pendientes().length);
}
