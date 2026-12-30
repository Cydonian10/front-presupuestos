import { resumenRoute } from './modules/resumen/resumen.routes';
import { cuentasRoute } from './modules/cuentas/cuentas.routes';
import { movimientosRoute } from './modules/movimientos/movimientos.routes';
import { presupuestosRoute } from './modules/presupuestos/presupuestos.routes';
import { categoriasRoute } from './modules/categorias/categorias.routes';
import { configuracionRoute } from './modules/configuracion/configuracion.routes';
import { sessionGuard } from './modules/auth/guards/session.guard';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: '',
    loadComponent: () => import('./layout/layout').then((m) => m.Layout),
    canActivate: [sessionGuard],
    children: [
      resumenRoute,
      cuentasRoute,
      movimientosRoute,
      presupuestosRoute,
      categoriasRoute,
      configuracionRoute,
    ],
  },
];
