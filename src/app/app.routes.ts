import { Routes } from '@angular/router';

import { Layout } from './layout';

export const routes: Routes = [
  {
    path: 'auth/login',
    title: 'Iniciar sesión | Presupuestos',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Layout,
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
