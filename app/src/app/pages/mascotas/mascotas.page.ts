import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonRefresher, IonRefresherContent,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonList, IonItemSliding, IonItem,
  IonAvatar, IonLabel, IonItemOptions, IonItemOption, IonIcon, IonFab, IonFabButton, IonNote,
  ActionSheetController, AlertController, ToastController,
} from '@ionic/angular';
import { EstadoRedComponent } from '../../components/estado-red.component';
import { Mascota, MascotasService } from '../../services/mascotas.service';

@Component({
  selector: 'app-mascotas',
  standalone: true,
  imports: [
    EstadoRedComponent,
    IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonRefresher,
    IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonList,
    IonItemSliding, IonItem, IonAvatar, IonLabel, IonItemOptions, IonItemOption, IonIcon, IonFab, IonFabButton, IonNote,
  ],
  templateUrl: './mascotas.page.html',
})
export class MascotasPage {
  readonly datos = inject(MascotasService);
  private router = inject(Router);
  private actionSheet = inject(ActionSheetController);
  private alert = inject(AlertController);
  private toast = inject(ToastController);

  private temporizador?: ReturnType<typeof setTimeout>;
  private inicioToque = { x: 0, y: 0 };
  private menuAbierto = false;

  /**
   * GESTO 4 — Long-press: mantener presionada una mascota 550 ms abre su menú contextual.
   * Se implementa con eventos táctiles propios (sin capturar el gesto) para que
   * no bloquee el swipe de ion-item-sliding sobre la misma fila.
   */
  inicioLongPress(ev: TouchEvent | MouseEvent, id: number): void {
    const punto = 'touches' in ev ? ev.touches[0] : ev;
    this.inicioToque = { x: punto.clientX, y: punto.clientY };
    this.menuAbierto = false;
    const fila = ev.currentTarget as HTMLElement;
    fila.classList.add('presionando');
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => {
      this.menuAbierto = true;
      fila.classList.remove('presionando');
      this.abrirMenuContextual(id);
    }, 550);
  }

  moverLongPress(ev: TouchEvent | MouseEvent): void {
    const punto = 'touches' in ev ? ev.touches[0] : ev;
    // Si el dedo se desplaza más de 10 px es un swipe o un scroll: se cancela el long-press.
    if (Math.abs(punto.clientX - this.inicioToque.x) > 10 || Math.abs(punto.clientY - this.inicioToque.y) > 10) {
      this.cancelarLongPress(ev.currentTarget as HTMLElement);
    }
  }

  finLongPress(ev: TouchEvent | MouseEvent): void {
    // Evita que al soltar el dedo el toque abra la ficha o cierre el menú recién abierto.
    if (this.menuAbierto && ev.cancelable) ev.preventDefault();
    this.cancelarLongPress(ev.currentTarget as HTMLElement);
  }

  private cancelarLongPress(el: HTMLElement): void {
    clearTimeout(this.temporizador);
    el?.classList.remove('presionando');
  }

  abrirFicha(m: Mascota, ev: Event): void {
    if (this.menuAbierto) { ev.preventDefault(); this.menuAbierto = false; return; }
    this.router.navigate(['/ficha', m.id]);
  }

  private async abrirMenuContextual(id: number): Promise<void> {
    const m = this.datos.porId(id);
    if (!m) return;
    if (navigator.vibrate) navigator.vibrate(30);
    const hoja = await this.actionSheet.create({
      header: m.nombre,
      subHeader: `${m.especie} · ${m.edad}`,
      buttons: [
        { text: 'Ver ficha', icon: 'eye-outline', handler: () => { this.router.navigate(['/ficha', m.id]); } },
        { text: 'Ver vacunas', icon: 'medkit-outline', handler: () => { this.router.navigate(['/vacunas', m.id]); } },
        { text: 'Compartir ficha', icon: 'share-social-outline', handler: () => { this.aviso(`Ficha de ${m.nombre} lista para compartir`); } },
        { text: 'Eliminar', role: 'destructive', icon: 'trash-outline', handler: () => { this.eliminar(m); } },
        { text: 'Cancelar', role: 'cancel', icon: 'close-outline' },
      ],
    });
    await hoja.present();
  }

  /** GESTO 2 — Pull-to-refresh: halar la lista hacia abajo la sincroniza. */
  async refrescar(ev: CustomEvent): Promise<void> {
    const r = await this.datos.sincronizar();
    (ev.target as unknown as { complete: () => void }).complete();
    this.aviso(r === 'offline' ? 'Sin conexión: se muestran los datos guardados en el teléfono' : 'Lista al día con la veterinaria');
  }

  /** GESTO 1 — Swipe para eliminar (ion-item-sliding). */
  async eliminar(m: Mascota, deslizable?: IonItemSliding): Promise<void> {
    await deslizable?.close();
    const posicion = this.datos.mascotas().findIndex(x => x.id === m.id);
    this.datos.eliminar(m.id);
    const t = await this.toast.create({
      message: `${m.nombre} se eliminó de la lista`,
      duration: 3000,
      buttons: [{ text: 'Deshacer', handler: () => this.datos.restaurar(m, posicion) }],
    });
    await t.present();
  }

  async agregar(): Promise<void> {
    const a = await this.alert.create({
      header: 'Nueva mascota',
      inputs: [
        { name: 'nombre', placeholder: 'Nombre', value: 'Coco' },
        { name: 'especie', placeholder: 'Especie', value: 'Conejo' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Guardar', handler: (v: { nombre: string; especie: string }) => { if (v.nombre) this.datos.agregar(v.nombre, v.especie || 'Sin especie'); } },
      ],
    });
    await a.present();
  }

  hora(): string {
    const u = this.datos.ultimaSincronizacion();
    return u ? `Sincronizado a las ${u.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })}` : 'Aún sin sincronizar';
  }

  private async aviso(texto: string): Promise<void> {
    const t = await this.toast.create({ message: texto, duration: 1800 });
    await t.present();
  }
}
