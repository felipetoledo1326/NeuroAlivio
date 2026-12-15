import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./reportes-page.component').then((m) => m.ReportesPageComponent),
  },
];

export default routes;
