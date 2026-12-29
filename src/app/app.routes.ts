import { sessionGuard } from './core/guards/session.guard';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth/register',
    data: { register: true },
    title: 'Crear cuenta | Presupuestos',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'auth/login',
    title: 'Iniciar sesión | Presupuestos',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    loadComponent: () => import('./layout').then((m) => m.Layout),
    canActivate: [sessionGuard],
    children: [
      { path: '', title: 'Resumen', children: [] },
      { path: 'cuentas', title: 'Mis cuentas', children: [] },
      { path: 'movimientos', title: 'Movimientos', children: [] },
      { path: 'presupuestos', title: 'Presupuestos', children: [] },
      { path: 'categorias', title: 'Categorías', children: [] },
      { path: 'configuracion', title: 'Configuración', children: [] },
    ],
  },
];
