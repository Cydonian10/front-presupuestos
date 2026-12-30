import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: 'register',
    data: { register: true },
    title: 'Crear cuenta | Presupuestos',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'login',
    title: 'Iniciar sesión | Presupuestos',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
];
