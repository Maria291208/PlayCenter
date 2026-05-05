import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard/auth.guard';

import { HomeComponent } from './components/home/home';
import { ProductosComponent } from './components/productos/productos';
import { LoginComponent } from './components/login/login';
import { RegistroComponent } from './components/registro/registro';
import { CarritoComponent } from './components/carrito/carrito';
import { Admin } from './components/admin/admin';
import { PedidoComponent } from './components/pedido/pedido';
import { VerpedidoComponent } from './components/verpedido/verpedido';
import { PedidoExito } from './components/pedido-exito/pedido-exito';
import { BusquedasComponent } from './components/busquedas/busquedas';
import { Ayuda } from './components/ayuda/ayuda';
import { EstadisticasComponent } from './components/estadisticas/estadisticas';
import path from 'path';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'productos', component: ProductosComponent },
  { path: 'carrito', component: CarritoComponent, canActivate: [authGuard] },
  { path: 'pedido', component: PedidoComponent, canActivate: [authGuard] },
  { path: 'pedido-exito', component: PedidoExito, canActivate: [authGuard] },
  { path: 'admin', component: Admin, canActivate: [authGuard] },
  { path: 'admin-pedidos', component: VerpedidoComponent, canActivate: [authGuard] },
  { path: 'admin-busquedas', component: BusquedasComponent, canActivate: [authGuard] },
  { path: 'estadisticas', component: EstadisticasComponent, canActivate: [authGuard] },
  { path: 'ayuda', component: Ayuda}

];