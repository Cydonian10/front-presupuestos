import { resumenRoute } from '@resumen/resumen.routes';
import { cuentasRoute } from '@cuentas/cuentas.routes';
import { movimientosRoute } from '@movimientos/movimientos.routes';
import { presupuestosRoute } from '@presupuestos/presupuestos.routes';
import { categoriasRoute } from '@categorias/categorias.routes';
import { configuracionRoute } from '@configuracion/configuracion.routes';
import { profileResolver } from '@auth/resolvers/profile.resolver';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('@auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: '',
    loadComponent: () => import('@layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    resolve: { profile: profileResolver },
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
