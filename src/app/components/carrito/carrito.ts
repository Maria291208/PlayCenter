import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Producto, SupabaseService } from '../../services/supabase';
import { Router } from '@angular/router';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrito.html',
})
export class CarritoComponent implements OnInit {

  carrito: Producto[] = [];
  total = 0;

  constructor(
    private router: Router,
    private supabaseService: SupabaseService
  ) {}

  ngOnInit() {
    this.cargarCarrito();
  }

  //  CLAVE DINÁMICA POR USUARIO
  getKey(): string {
    const user = this.supabaseService.usuario;
    return user ? `carrito_${user.id}` : 'carrito_invitado';
  }

  //  CARGAR CARRITO CORRECTO
  cargarCarrito() {
    const key = this.getKey();
    this.carrito = JSON.parse(localStorage.getItem(key) || '[]');
    this.calcularTotal();
  }

  // TOTAL
  calcularTotal() {
    this.total = this.carrito.reduce((sum, p) => {
      return sum + (p.oferta ? p.precio_oferta : p.precio);
    }, 0);
  }

  // ELIMINAR PRODUCTO
  eliminar(index: number) {
    this.carrito.splice(index, 1);

    const key = this.getKey();
    localStorage.setItem(key, JSON.stringify(this.carrito));

    this.calcularTotal();

    //  actualizar contador flotante
    window.dispatchEvent(new Event('storage'));
  }

  //  IR A PEDIDO
  irPedido() {
    this.router.navigate(['/pedido']);
  }

}