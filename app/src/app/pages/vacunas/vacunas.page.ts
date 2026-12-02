import { Component, computed, inject, input, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonBackButton, IonMenuButton, IonTitle, IonContent, IonRefresher,
  IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonButton,
  IonIcon, IonList, IonListHeader, IonItemSliding, IonItem, IonLabel, IonItemOptions, IonItemOption, IonBadge,
  IonFab, IonFabButton, IonNote, AlertController, ToastController,
} from '@ionic/angular';
import { EstadoRedComponent } from '../../components/estado-red.component';
import { MascotasService, Vacuna } from '../../services/mascotas.service';

@Component({
  selector: 'app-vacunas',
  standalone: true,
  imports: [
    EstadoRedComponent,
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonMenuButton, IonTitle, IonContent, IonRefresher,
    IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonButton,
    IonIcon, IonList, IonListHeader, IonItemSliding, IonItem, IonLabel, IonItemOptions, IonItemOption, IonBadge,
    IonFab, IonFabButton, IonNote,
  ],
  templateUrl: './vacunas.page.html',
})
export class VacunasPage {
  readonly datos = inject(MascotasService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);
  readonly id = input.required<string>();
  readonly mascota = computed(() => this.datos.porId(Number(this.id())));
  readonly avisoActivo = signal(false);

  alternarAviso(): void {
    this.avisoActivo.update(v => !v);
    this.mensaje(this.avisoActivo() ? 'Aviso activado para la próxima vacuna' : 'Aviso desactivado');
  }

  /** Pull-to-refresh: consulta de nuevo el historial en la clínica. */
  async refrescar(ev: CustomEvent): Promise<void> {
    const r = await this.datos.sincronizar();
    (ev.target as unknown as { complete: () => void }).complete();
    this.mensaje(r === 'offline' ? 'Sin conexión: se muestra el historial guardado en el teléfono' : 'Historial al día');
  }

  async eliminarVacuna(v: Vacuna, deslizable: IonItemSliding): Promise<void> {
    await deslizable.close();
    const m = this.mascota();
    if (m) this.datos.eliminarVacuna(m.id, v.id);
    this.mensaje(`Registro «${v.nombre}» eliminado`);
  }

  /** Registra una vacuna. Sin conexión se guarda en el teléfono y se envía al reconectar. */
  async registrar(): Promise<void> {
    const m = this.mascota();
    if (!m) return;
    const hoy = new Date().toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' });
    const a = await this.alert.create({
      header: 'Registrar vacuna',
      subHeader: m.nombre,
      inputs: [
        { name: 'nombre', placeholder: 'Vacuna', value: 'Antirrábica' },
        { name: 'fecha', placeholder: 'Fecha', value: hoy },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Guardar', handler: (v: { nombre: string; fecha: string }) => { if (v.nombre) this.datos.registrarVacuna(m.id, v.nombre, v.fecha || hoy); } },
      ],
    });
    await a.present();
  }

  hora(): string {
    const u = this.datos.ultimaSincronizacion();
    return u ? u.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' }) : 'sin sincronizar';
  }

  private async mensaje(texto: string): Promise<void> {
    const t = await this.toast.create({ message: texto, duration: 1700 });
    await t.present();
  }
}
