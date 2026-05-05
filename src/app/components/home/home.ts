import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SupabaseService, Producto } from '../../services/supabase';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit {

  constructor(
    public supabaseService: SupabaseService,
    private router: Router
  ) {}

  ngOnInit() {
    this.supabaseService.obtenerProductos();
  }

  // REACTIVO
  get productos(): Producto[] {
    return this.supabaseService.productos().slice(0, 3);
  }

  get ofertas(): Producto[] {
    return this.supabaseService.productos().filter(p => p.oferta);
  }

  irProductos() {
    this.router.navigate(['/productos']);
  }
  mensaje = '';

agregarCarrito(producto: Producto) {
  const user = this.supabaseService.usuario;
  const key = user ? `carrito_${user.id}` : 'carrito_invitado';
  let carrito = JSON.parse(localStorage.getItem(key) || '[]');

carrito.push(producto);

localStorage.setItem(key, JSON.stringify(carrito));

window.dispatchEvent(new Event('storage'));


  this.mensaje = 'Producto agregado al carrito 🛒';

  setTimeout(() => {
    this.mensaje = '';
  }, 2000);
}
}