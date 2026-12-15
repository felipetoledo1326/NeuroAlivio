import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./panel-page.component').then((m) => m.PanelPageComponent),
  },
];

export default routes;
