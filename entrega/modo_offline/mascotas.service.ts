import { Injectable, inject, signal } from '@angular/core';
import { AlmacenService } from './almacen.service';
import { SyncService } from './sync.service';
import { NetworkService } from './network.service';

export interface Vacuna {
  id: number;
  nombre: string;
  fecha: string;
  estado: 'Aplicada' | 'Pendiente';
}

export interface Mascota {
  id: number;
  nombre: string;
  especie: string;
  raza: string;
  edad: string;
  peso: string;
  foto: string;
  color: string;
  proxima: { nombre: string; fecha: string };
  medicacion: string;
  laboratorio: string;
  vacunas: Vacuna[];
}

const INICIALES: Mascota[] = [
  {
    id: 1, nombre: 'Luna', especie: 'Perra', raza: 'Mestiza', edad: '3 años', peso: '14 kg',
    foto: 'assets/luna.svg', color: '#D6EAE1',
    proxima: { nombre: 'Antirrábica', fecha: '10 de diciembre' },
    medicacion: 'Sin registros activos', laboratorio: '1 informe recibido',
    vacunas: [
      { id: 11, nombre: 'Polivalente', fecha: '15 de agosto de 2026', estado: 'Aplicada' },
      { id: 12, nombre: 'Desparasitación', fecha: '2 de septiembre de 2026', estado: 'Aplicada' },
      { id: 13, nombre: 'Tos de las perreras', fecha: '10 de octubre de 2026', estado: 'Aplicada' },
    ],
  },
  {
    id: 2, nombre: 'Milo', especie: 'Gato', raza: 'Doméstico', edad: '2 años', peso: '4 kg',
    foto: 'assets/milo.svg', color: '#F5EAD8',
    proxima: { nombre: 'Triple felina', fecha: '18 de diciembre' },
    medicacion: 'Antipulgas mensual', laboratorio: 'Sin informes',
    vacunas: [
      { id: 21, nombre: 'Triple felina', fecha: '18 de junio de 2026', estado: 'Aplicada' },
      { id: 22, nombre: 'Leucemia felina', fecha: '20 de julio de 2026', estado: 'Aplicada' },
    ],
  },
  {
    id: 3, nombre: 'Toby', especie: 'Perro', raza: 'Beagle', edad: '5 años', peso: '11 kg',
    foto: 'assets/toby.svg', color: '#E4ECF4',
    proxima: { nombre: 'Polivalente', fecha: '5 de enero' },
    medicacion: 'Suplemento articular', laboratorio: '2 informes recibidos',
    vacunas: [
      { id: 31, nombre: 'Antirrábica', fecha: '3 de marzo de 2026', estado: 'Aplicada' },
    ],
  },
];

const CLAVE_MASCOTAS = 'mascotas';

@Injectable({ providedIn: 'root' })
export class MascotasService {
  private almacen = inject(AlmacenService);
  private sync = inject(SyncService);
  private red = inject(NetworkService);

  readonly mascotas = signal<Mascota[]>(structuredClone(INICIALES));
  private siguienteId = 100;
  /** Id del cambio en cola por cada mascota eliminada, para poder deshacer sin enviarlo. */
  private eliminaciones = new Map<number, string>();

  /** Carga los datos guardados en el teléfono (si existen). Funciona sin internet. */
  async iniciar(): Promise<void> {
    const guardadas = await this.almacen.leer<Mascota[]>(CLAVE_MASCOTAS);
    if (guardadas?.length) {
      this.mascotas.set(guardadas);
      this.siguienteId = Math.max(100, ...guardadas.map(m => m.id + 1), ...guardadas.flatMap(m => m.vacunas.map(v => v.id + 1)));
    }
  }

  /** Hora de la última sincronización confirmada (o null si aún no hay). */
  ultimaSincronizacion(): Date | null {
    return this.sync.ultimaSincronizacion();
  }

  porId(id: number): Mascota | undefined {
    return this.mascotas().find(m => m.id === id);
  }

  eliminar(id: number): Mascota | undefined {
    const m = this.porId(id);
    if (!m) return undefined;
    this.mascotas.update(lista => lista.filter(x => x.id !== id));
    void this.persistir();
    void this.sync.registrar('mascota_eliminada', `Eliminar a ${m.nombre}`, { id: m.id }).then(() => {
      const enCola = this.sync.pendientes().find(c => c.tipo === 'mascota_eliminada' && (c.datos as { id: number }).id === m.id);
      if (enCola) this.eliminaciones.set(m.id, enCola.id);
    });
    return m;
  }

  restaurar(m: Mascota, posicion: number): void {
    this.mascotas.update(lista => {
      const copia = [...lista];
      copia.splice(Math.min(posicion, copia.length), 0, m);
      return copia;
    });
    void this.persistir();
    // Si la eliminación aún no salió del teléfono, basta con quitarla de la cola.
    const pendiente = this.eliminaciones.get(m.id);
    this.eliminaciones.delete(m.id);
    if (pendiente) void this.sync.descartar(pendiente);
    else void this.sync.registrar('mascota_nueva', `Restaurar a ${m.nombre}`, m);
  }

  agregar(nombre: string, especie: string): void {
    const nueva: Mascota = {
      id: this.siguienteId++, nombre, especie, raza: 'Sin registrar', edad: 'Sin registrar', peso: '—',
      foto: 'assets/paw.svg', color: '#EEF2F6',
      proxima: { nombre: 'Por programar', fecha: 'Consulta pendiente' },
      medicacion: 'Sin registros activos', laboratorio: 'Sin informes', vacunas: [],
    };
    this.mascotas.update(lista => [...lista, nueva]);
    void this.persistir();
    void this.sync.registrar('mascota_nueva', `Nueva mascota: ${nombre}`, nueva);
  }

  registrarVacuna(mascotaId: number, nombre: string, fecha: string): void {
    const vacuna: Vacuna = { id: this.siguienteId++, nombre, fecha, estado: 'Aplicada' };
    const m = this.porId(mascotaId);
    this.mascotas.update(lista => lista.map(x => x.id !== mascotaId ? x : { ...x, vacunas: [vacuna, ...x.vacunas] }));
    void this.persistir();
    void this.sync.registrar('vacuna_nueva', `Vacuna ${nombre} para ${m?.nombre ?? 'mascota'}`, { mascotaId, ...vacuna });
  }

  eliminarVacuna(mascotaId: number, vacunaId: number): void {
    const v = this.porId(mascotaId)?.vacunas.find(x => x.id === vacunaId);
    this.mascotas.update(lista => lista.map(m => m.id !== mascotaId ? m : { ...m, vacunas: m.vacunas.filter(v => v.id !== vacunaId) }));
    void this.persistir();
    void this.sync.registrar('vacuna_eliminada', `Quitar registro ${v?.nombre ?? ''}`.trim(), { mascotaId, vacunaId });
  }

  /**
   * Pull-to-refresh: con conexión envía lo pendiente; sin conexión avisa que se muestran
   * los datos guardados en el teléfono.
   */
  async sincronizar(): Promise<'ok' | 'offline'> {
    if (!this.red.conectado()) return 'offline';
    await this.sync.sincronizar(true);
    return 'ok';
  }

  /** Guarda la lista completa en el teléfono después de cada cambio. */
  private persistir(): Promise<void> {
    return this.almacen.guardar(CLAVE_MASCOTAS, this.mascotas());
  }
}
