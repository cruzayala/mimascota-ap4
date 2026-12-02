import { Injectable, inject, signal } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { AlmacenService } from './almacen.service';
import { NetworkService } from './network.service';

/** Un cambio hecho en la app que todavía debe llegar al servidor de la clínica. */
export interface Cambio {
  id: string;
  tipo: 'mascota_nueva' | 'mascota_eliminada' | 'vacuna_nueva' | 'vacuna_eliminada';
  descripcion: string;
  datos: unknown;
  creado: string; // fecha ISO
}

/** Un cambio que el servidor ya confirmó. */
export interface CambioSincronizado extends Cambio {
  respuesta: number; // código HTTP
  enviado: string;   // fecha ISO
}

const CLAVE_COLA = 'cola_sync';
const CLAVE_HISTORIAL = 'historial_sync';
const CLAVE_ULTIMA = 'ultima_sync';
/** API pública de pruebas que responde como un servidor real (HTTP 201 al crear). */
const SERVIDOR = 'https://jsonplaceholder.typicode.com/posts';

/**
 * MODO OFFLINE Y SINCRONIZACIÓN
 * - Sin conexión: cada cambio se guarda en una cola dentro del teléfono (@ionic/storage).
 * - Al volver la conexión: la cola se envía sola al servidor, en el mismo orden en que se hizo.
 * - Si un envío falla, se detiene y lo pendiente queda guardado para el próximo intento.
 */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private almacen = inject(AlmacenService);
  private red = inject(NetworkService);
  private toast = inject(ToastController);

  readonly pendientes = signal<Cambio[]>([]);
  readonly historial = signal<CambioSincronizado[]>([]);
  readonly sincronizando = signal(false);
  readonly ultimaSincronizacion = signal<Date | null>(null);

  async iniciar(): Promise<void> {
    this.pendientes.set((await this.almacen.leer<Cambio[]>(CLAVE_COLA)) ?? []);
    this.historial.set((await this.almacen.leer<CambioSincronizado[]>(CLAVE_HISTORIAL)) ?? []);
    const ultima = await this.almacen.leer<string>(CLAVE_ULTIMA);
    this.ultimaSincronizacion.set(ultima ? new Date(ultima) : null);

    // Reacción a los cambios de red detectados por NetworkService.
    this.red.cambios.subscribe(async (conectado) => {
      if (!conectado) {
        await this.aviso('Estás sin conexión, tus datos se guardarán localmente', 'warning');
      } else {
        await this.aviso('Conexión restablecida', 'success', 1500);
        await this.sincronizar(true);
      }
    });

    // Si la app se abre con conexión y había cambios guardados de antes, se envían.
    if (this.red.conectado() && this.pendientes().length) await this.sincronizar(true);
  }

  /** Registra un cambio. Con conexión se envía enseguida; sin conexión queda en la cola. */
  async registrar(tipo: Cambio['tipo'], descripcion: string, datos: unknown): Promise<void> {
    const cambio: Cambio = { id: crypto.randomUUID(), tipo, descripcion, datos, creado: new Date().toISOString() };
    this.pendientes.update(c => [...c, cambio]);
    await this.almacen.guardar(CLAVE_COLA, this.pendientes());

    if (this.red.conectado()) {
      await this.sincronizar(false);
    } else {
      await this.aviso(`Sin conexión: «${descripcion}» quedó guardado en el teléfono`, 'warning');
    }
  }

  /** Quita de la cola un cambio que todavía no se envió (por ejemplo, al tocar «Deshacer»). */
  async descartar(id: string): Promise<boolean> {
    const antes = this.pendientes().length;
    this.pendientes.update(c => c.filter(x => x.id !== id));
    await this.almacen.guardar(CLAVE_COLA, this.pendientes());
    return this.pendientes().length < antes;
  }

  /** Envía la cola al servidor. Devuelve cuántos cambios se sincronizaron. */
  async sincronizar(avisar: boolean): Promise<number> {
    if (this.sincronizando() || !this.red.conectado()) return 0;
    this.sincronizando.set(true);
    let enviados = 0;
    try {
      for (const cambio of [...this.pendientes()]) {
        const r = await fetch(SERVIDOR, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=UTF-8' },
          body: JSON.stringify({ title: cambio.descripcion, body: JSON.stringify(cambio.datos), userId: 1 }),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);

        // Confirmado: sale de la cola y pasa al historial.
        const hecho: CambioSincronizado = { ...cambio, respuesta: r.status, enviado: new Date().toISOString() };
        this.pendientes.update(c => c.filter(x => x.id !== cambio.id));
        this.historial.update(h => [hecho, ...h].slice(0, 20));
        await this.almacen.guardar(CLAVE_COLA, this.pendientes());
        await this.almacen.guardar(CLAVE_HISTORIAL, this.historial());
        enviados++;
      }
      this.ultimaSincronizacion.set(new Date());
      await this.almacen.guardar(CLAVE_ULTIMA, new Date().toISOString());
      if (avisar && enviados > 0) {
        await this.aviso(enviados === 1 ? '1 cambio sincronizado con la clínica' : `${enviados} cambios sincronizados con la clínica`, 'success');
      }
    } catch {
      // Sin respuesta del servidor: lo pendiente sigue guardado y se reintenta al reconectar.
      if (avisar) await this.aviso('No se pudo sincronizar. Se reintentará al reconectar.', 'warning');
    } finally {
      this.sincronizando.set(false);
    }
    return enviados;
  }

  private async aviso(mensaje: string, color: 'success' | 'warning', duracion = 2600): Promise<void> {
    const t = await this.toast.create({ message: mensaje, duration: duracion, position: 'bottom', color, cssClass: 'aviso-red' });
    await t.present();
  }
}
