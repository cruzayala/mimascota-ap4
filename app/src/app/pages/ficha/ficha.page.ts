import { Component, computed, ElementRef, inject, input, signal, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonButtons, IonBackButton, IonMenuButton, IonTitle, IonContent, IonCard,
  IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel,
  IonFab, IonFabButton, IonFabList, IonChip, IonRefresher, IonRefresherContent, ToastController,
} from '@ionic/angular';
import { EstadoRedComponent } from '../../components/estado-red.component';
import { MascotasService } from '../../services/mascotas.service';

@Component({
  selector: 'app-ficha',
  standalone: true,
  imports: [
    EstadoRedComponent,
    RouterLink, IonHeader, IonToolbar, IonButtons, IonBackButton, IonMenuButton, IonTitle, IonContent, IonCard,
    IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel,
    IonFab, IonFabButton, IonFabList, IonChip, IonRefresher, IonRefresherContent,
  ],
  templateUrl: './ficha.page.html',
})
export class FichaPage {
  private datos = inject(MascotasService);
  private toast = inject(ToastController);
  readonly id = input.required<string>();
  readonly mascota = computed(() => this.datos.porId(Number(this.id())));

  @ViewChild('marcoFoto') marco!: ElementRef<HTMLDivElement>;
  readonly escala = signal(1);
  private escalaInicial = 1;
  private distanciaInicial = 0;
  private origen = { x: 50, y: 50 };
  private desplazamiento = { x: 0, y: 0 };
  private ultimoToque = { x: 0, y: 0 };

  /** GESTO 3 — Pinch/Zoom: con dos dedos se acerca o aleja la foto de la mascota. */
  alTocar(ev: TouchEvent): void {
    if (ev.touches.length === 2) {
      this.distanciaInicial = this.distancia(ev.touches[0], ev.touches[1]);
      this.escalaInicial = this.escala();
      const r = this.marco.nativeElement.getBoundingClientRect();
      const cx = (ev.touches[0].clientX + ev.touches[1].clientX) / 2;
      const cy = (ev.touches[0].clientY + ev.touches[1].clientY) / 2;
      if (this.escala() === 1) this.origen = { x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 };
    } else if (ev.touches.length === 1) {
      this.ultimoToque = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
    }
  }

  alMover(ev: TouchEvent): void {
    if (ev.touches.length === 2 && this.distanciaInicial > 0) {
      ev.preventDefault();
      const nueva = this.escalaInicial * (this.distancia(ev.touches[0], ev.touches[1]) / this.distanciaInicial);
      this.escala.set(Math.min(4, Math.max(1, nueva)));
      if (this.escala() === 1) this.desplazamiento = { x: 0, y: 0 };
      this.aplicar();
    } else if (ev.touches.length === 1 && this.escala() > 1) {
      // Con la foto ampliada, un dedo permite recorrerla.
      ev.preventDefault();
      this.desplazamiento.x += ev.touches[0].clientX - this.ultimoToque.x;
      this.desplazamiento.y += ev.touches[0].clientY - this.ultimoToque.y;
      this.ultimoToque = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
      this.aplicar();
    }
  }

  alSoltar(ev: TouchEvent): void {
    if (ev.touches.length < 2) this.distanciaInicial = 0;
  }

  restablecer(): void {
    this.escala.set(1);
    this.desplazamiento = { x: 0, y: 0 };
    this.aplicar();
  }

  private aplicar(): void {
    const img = this.marco.nativeElement.querySelector('img') as HTMLImageElement;
    img.style.transformOrigin = `${this.origen.x}% ${this.origen.y}%`;
    img.style.transform = `translate(${this.desplazamiento.x}px, ${this.desplazamiento.y}px) scale(${this.escala()})`;
  }

  private distancia(a: Touch, b: Touch): number {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  async refrescar(ev: CustomEvent): Promise<void> {
    const r = await this.datos.sincronizar();
    (ev.target as unknown as { complete: () => void }).complete();
    if (r === 'offline') this.aviso('Sin conexión: se muestra la ficha guardada en el teléfono');
  }

  async aviso(texto: string): Promise<void> {
    const t = await this.toast.create({ message: texto, duration: 1800 });
    await t.present();
  }
}
