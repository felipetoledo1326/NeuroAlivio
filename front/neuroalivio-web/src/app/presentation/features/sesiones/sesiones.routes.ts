import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./sesiones-page.component').then((m) => m.SesionesPageComponent),
  },
];

export default routes;
