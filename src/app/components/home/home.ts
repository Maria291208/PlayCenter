import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SupabaseService, Producto } from '../../services/supabase';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit {

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    public supabaseService: SupabaseService,
    private router: Router
  ) {}


  ngOnInit() {
    this.supabaseService.obtenerProductos();
  }
  @ViewChild('carrusel') carrusel!: ElementRef;
  ngAfterViewInit() {

  if (isPlatformBrowser(this.platformId)) {

    setInterval(() => {
      this.scrollCarrusel(1);
    }, 4000);

  }

}
scrollCarrusel(direccion: number) {

  if (!isPlatformBrowser(this.platformId)) return;

  const el = this.carrusel?.nativeElement;

  if (!el) return;

  el.scrollLeft += direccion * 400;

}
comprarOferta(p: any) {

  if (!this.supabaseService.isLoggedIn()) {
    alert('Debes iniciar sesión');
    this.router.navigate(['/login']);
    return;
  }

  this.agregarCarrito(p);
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