import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./agenda-page.component').then((m) => m.AgendaPageComponent),
  },
];

export default routes;
