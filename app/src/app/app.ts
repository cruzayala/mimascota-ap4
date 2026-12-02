import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent, IonList, IonListHeader,
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterOutlet, IonNote, IonFooter, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  pawOutline, paw, documentTextOutline, documentText, medkitOutline, medkit, logOutOutline,
  trashOutline, addOutline, chevronForward, notificationsOutline, notifications, shareSocialOutline,
  createOutline, closeOutline, flaskOutline, bandageOutline, refreshOutline, expandOutline, eyeOutline,
  wifi, cloudOfflineOutline, syncOutline, timeOutline, checkmarkCircle,
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive, IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent,
    IonList, IonListHeader, IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterOutlet, IonNote, IonFooter,
  ],
  template: `
  <ion-app>
    <!-- ion-split-pane: en tablet (>= 768 px) el menú queda fijo a la izquierda -->
    <ion-split-pane contentId="main" when="md">
      <ion-menu contentId="main" type="overlay" menuId="principal">
        <ion-header class="ion-no-border">
          <ion-toolbar class="menu-encabezado">
            <div class="marca">
              <img src="assets/paw.svg" alt="Logo de MiMascota" class="logo" />
              <div>
                <h2>MiMascota</h2>
                <p>Máximo Pérez</p>
              </div>
            </div>
          </ion-toolbar>
        </ion-header>
        <ion-content>
          <ion-list lines="none" class="menu-lista">
            <ion-list-header>Navegación</ion-list-header>
            @for (op of opciones; track op.url) {
              <ion-menu-toggle [autoHide]="false">
                <ion-item button detail="false" [routerLink]="op.url" routerLinkActive="seleccionado" routerDirection="root">
                  <ion-icon slot="start" [name]="op.icono"></ion-icon>
                  <ion-label>{{ op.titulo }}</ion-label>
                </ion-item>
              </ion-menu-toggle>
            }
          </ion-list>
          <ion-list lines="none" class="menu-lista">
            <ion-list-header>Cuenta</ion-list-header>
            <ion-menu-toggle [autoHide]="false">
              <ion-item button detail="false" (click)="cerrarSesion()">
                <ion-icon slot="start" name="log-out-outline"></ion-icon>
                <ion-label>Cerrar sesión</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>
        </ion-content>
        <ion-footer class="ion-no-border">
          <ion-note class="pie">UAPA · Programación de Dispositivos Móviles</ion-note>
        </ion-footer>
      </ion-menu>
      <ion-router-outlet id="main"></ion-router-outlet>
    </ion-split-pane>
  </ion-app>`,
})
export class App {
  private toast = inject(ToastController);
  readonly opciones = [
    { titulo: 'Mis mascotas', url: '/mascotas', icono: 'paw-outline' },
    { titulo: 'Ficha de Luna', url: '/ficha/1', icono: 'document-text-outline' },
    { titulo: 'Vacunas de Luna', url: '/vacunas/1', icono: 'medkit-outline' },
    { titulo: 'Sincronización', url: '/sincronizacion', icono: 'sync-outline' },
  ];

  constructor() {
    addIcons({
      pawOutline, paw, documentTextOutline, documentText, medkitOutline, medkit, logOutOutline,
      trashOutline, addOutline, chevronForward, notificationsOutline, notifications, shareSocialOutline,
      createOutline, closeOutline, flaskOutline, bandageOutline, refreshOutline, expandOutline, eyeOutline,
      wifi, cloudOfflineOutline, syncOutline, timeOutline, checkmarkCircle,
    });
  }

  async cerrarSesion(): Promise<void> {
    const t = await this.toast.create({ message: 'Sesión cerrada (demostración)', duration: 1600, position: 'bottom' });
    await t.present();
  }
}
