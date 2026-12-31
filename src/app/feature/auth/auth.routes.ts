import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: 'register',
    title: 'Crear cuenta | Presupuestos',
    loadComponent: () => import('@auth/pages/register/register').then((m) => m.Register),
  },
  {
    path: 'login',
    title: 'Iniciar sesión | Presupuestos',
    loadComponent: () => import('@auth/pages/login/login').then((m) => m.Login),
  },
];
