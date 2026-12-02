import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'edu.uapa.mimascota',
  appName: 'MiMascota',
  webDir: 'dist/mimascota/browser',
  android: {
    // La WebView queda debajo de la barra de estado, sin superponerse.
    adjustMarginsForEdgeToEdge: 'force',
  },
};

export default config;
