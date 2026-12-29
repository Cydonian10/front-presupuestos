import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Resumen', children: [] },
  { path: 'cuentas', title: 'Mis cuentas', children: [] },
  { path: 'movimientos', title: 'Movimientos', children: [] },
  { path: 'presupuestos', title: 'Presupuestos', children: [] },
  { path: 'categorias', title: 'Categorías', children: [] },
  { path: 'configuracion', title: 'Configuración', children: [] },
];
