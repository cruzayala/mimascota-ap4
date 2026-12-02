import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

/**
 * PERSISTENCIA LOCAL
 * Envuelve @ionic/storage. En Android guarda los datos dentro de la app (IndexedDB de la WebView),
 * así que siguen ahí aunque se cierre la app o no haya internet.
 */
@Injectable({ providedIn: 'root' })
export class AlmacenService {
  private storage = inject(Storage);
  private listo?: Promise<Storage>;

  private abrir(): Promise<Storage> {
    // create() prepara el motor de almacenamiento una sola vez.
    this.listo ??= this.storage.create();
    return this.listo;
  }

  async leer<T>(clave: string): Promise<T | null> {
    const s = await this.abrir();
    return (await s.get(clave)) ?? null;
  }

  async guardar<T>(clave: string, valor: T): Promise<void> {
    const s = await this.abrir();
    await s.set(clave, valor);
  }
}
