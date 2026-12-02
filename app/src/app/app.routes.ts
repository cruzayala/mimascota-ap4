import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'mascotas', pathMatch: 'full' },
  { path: 'mascotas', loadComponent: () => import('./pages/mascotas/mascotas.page').then(m => m.MascotasPage) },
  { path: 'ficha/:id', loadComponent: () => import('./pages/ficha/ficha.page').then(m => m.FichaPage) },
  { path: 'vacunas/:id', loadComponent: () => import('./pages/vacunas/vacunas.page').then(m => m.VacunasPage) },
  { path: 'sincronizacion', loadComponent: () => import('./pages/sincronizacion/sincronizacion.page').then(m => m.SincronizacionPage) },
  { path: '**', redirectTo: 'mascotas' },
];
