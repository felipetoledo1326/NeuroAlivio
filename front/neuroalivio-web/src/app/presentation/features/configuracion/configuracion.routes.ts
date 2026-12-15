import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./configuracion-page.component').then((m) => m.ConfiguracionPageComponent),
  },
];

export default routes;
