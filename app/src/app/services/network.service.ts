import { Injectable, NgZone, inject, signal } from '@angular/core';
import { Network, ConnectionStatus } from '@capacitor/network';
import { PluginListenerHandle } from '@capacitor/core';
import { Subject } from 'rxjs';

export type TipoRed = ConnectionStatus['connectionType'];

/**
 * DETECTOR DE RED
 * Usa @capacitor/network para conocer el estado de la conexión:
 *  - Network.getStatus(): lee el estado actual una sola vez (al abrir la app).
 *  - Network.addListener('networkStatusChange', ...): avisa cada vez que la red cambia
 *    (por ejemplo, al activar o desactivar el modo avión).
 * El estado se expone con signals para que la interfaz se actualice sola.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private zone = inject(NgZone);
  private escucha?: PluginListenerHandle;

  /** true si hay conexión a internet. */
  readonly conectado = signal(true);
  /** 'wifi', 'cellular', 'none' o 'unknown'. */
  readonly tipo = signal<TipoRed>('unknown');
  /** Emite true al reconectar y false al perder la conexión. */
  readonly cambios = new Subject<boolean>();

  async iniciar(): Promise<void> {
    // 1) Estado actual al abrir la app.
    const estado = await Network.getStatus();
    this.aplicar(estado, false);

    // 2) Cambios en tiempo real. El callback llega fuera de Angular, por eso se usa NgZone.
    this.escucha = await Network.addListener('networkStatusChange', (nuevo) => {
      this.zone.run(() => this.aplicar(nuevo, true));
    });
  }

  async detener(): Promise<void> {
    await this.escucha?.remove();
  }

  /** Texto corto para la interfaz, por ejemplo «WiFi» o «Datos móviles». */
  nombreTipo(): string {
    switch (this.tipo()) {
      case 'wifi': return 'WiFi';
      case 'cellular': return 'Datos móviles';
      case 'none': return 'Sin red';
      default: return 'Red';
    }
  }

  private aplicar(estado: ConnectionStatus, avisar: boolean): void {
    const antes = this.conectado();
    this.conectado.set(estado.connected);
    this.tipo.set(estado.connectionType);
    if (avisar && antes !== estado.connected) this.cambios.next(estado.connected);
  }
}
