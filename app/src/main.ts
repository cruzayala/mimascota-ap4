import { bootstrapApplication } from '@angular/platform-browser';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// En Android, la barra de estado toma el color principal de la app.
if (Capacitor.isNativePlatform()) {
  StatusBar.setBackgroundColor({ color: '#14665f' }).catch(() => {});
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
