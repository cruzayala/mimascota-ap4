import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardSubtitle, IonCardTitle, IonCardContent, IonButton, IonIcon, IonList, IonListHeader, IonItem,
  IonLabel, IonNote, IonSpinner,
} from '@ionic/angular';
import { EstadoRedComponent } from '../../components/estado-red.component';
import { NetworkService } from '../../services/network.service';
import { SyncService } from '../../services/sync.service';

/** Pantalla que muestra el estado de la red, la cola de cambios pendientes y lo ya sincronizado. */
@Component({
  selector: 'app-sincronizacion',
  standalone: true,
  imports: [
    DatePipe, EstadoRedComponent, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent, IonButton, IonIcon, IonList,
    IonListHeader, IonItem, IonLabel, IonNote, IonSpinner,
  ],
  template: `
  <ion-header>
    <ion-toolbar color="primary">
      <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
      <ion-title>Sincronización</ion-title>
    </ion-toolbar>
    <app-estado-red></app-estado-red>
  </ion-header>

  <ion-content>
    <ion-card class="tarjeta-red" [class.offline]="!red.conectado()">
      <ion-card-header>
        <ion-card-subtitle>Estado de la conexión</ion-card-subtitle>
        <ion-card-title>
          <ion-icon [name]="red.conectado() ? 'wifi' : 'cloud-offline-outline'"></ion-icon>
          {{ red.conectado() ? 'En línea · ' + red.nombreTipo() : 'Sin conexión' }}
        </ion-card-title>
      </ion-card-header>
      <ion-card-content>
        <div class="cifras">
          <div><small>Pendientes</small><strong>{{ sync.pendientes().length }}</strong></div>
          <div><small>Enviados</small><strong>{{ sync.historial().length }}</strong></div>
          <div><small>Última sincronización</small><strong>{{ sync.ultimaSincronizacion() ? (sync.ultimaSincronizacion() | date:'h:mm:ss a') : '—' }}</strong></div>
        </div>
        <ion-button expand="block" [disabled]="!red.conectado() || sync.sincronizando() || !sync.pendientes().length" (click)="sync.sincronizar(true)">
          @if (sync.sincronizando()) { <ion-spinner name="dots"></ion-spinner> } @else { <ion-icon slot="start" name="sync-outline"></ion-icon> }
          Sincronizar ahora
        </ion-button>
      </ion-card-content>
    </ion-card>

    <ion-list inset="true">
      <ion-list-header>Guardado en el teléfono ({{ sync.pendientes().length }})</ion-list-header>
      @for (c of sync.pendientes(); track c.id) {
        <ion-item>
          <ion-icon slot="start" name="time-outline" color="warning"></ion-icon>
          <ion-label><h3>{{ c.descripcion }}</h3><p>Guardado {{ c.creado | date:'h:mm:ss a' }} · espera conexión</p></ion-label>
        </ion-item>
      } @empty {
        <ion-item><ion-label class="vacio">No hay cambios pendientes.</ion-label></ion-item>
      }
    </ion-list>

    <ion-list inset="true">
      <ion-list-header>Confirmado por el servidor</ion-list-header>
      @for (c of sync.historial(); track c.id) {
        <ion-item>
          <ion-icon slot="start" name="checkmark-circle" color="success"></ion-icon>
          <ion-label><h3>{{ c.descripcion }}</h3><p>Hecho {{ c.creado | date:'h:mm:ss a' }} · enviado {{ c.enviado | date:'h:mm:ss a' }}</p></ion-label>
          <ion-note slot="end">HTTP {{ c.respuesta }}</ion-note>
        </ion-item>
      } @empty {
        <ion-item><ion-label class="vacio">Todavía no se ha enviado nada.</ion-label></ion-item>
      }
    </ion-list>
  </ion-content>`,
})
export class SincronizacionPage {
  readonly red = inject(NetworkService);
  readonly sync = inject(SyncService);
}
