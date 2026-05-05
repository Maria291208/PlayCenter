
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar';
import { Component, OnInit , signal } from '@angular/core';
import { SupabaseService } from './services/supabase';
import { FooterComponent } from './components/footer/footer';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet, FooterComponent, CommonModule],
  templateUrl: './app.html',
})
export class App implements OnInit {

  cantidadCarrito = 0;

  constructor(private supabaseService: SupabaseService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {

    // 🔥 SOLO EN NAVEGADOR
    if (isPlatformBrowser(this.platformId)) {
      this.actualizarCarrito();

      window.addEventListener('storage', () => {
        this.actualizarCarrito();
      });
    }
  }
  actualizarCarrito() {

  if (!isPlatformBrowser(this.platformId)) return;

  const user = this.supabaseService.usuario;

  const key = user ? `carrito_${user.id}` : 'carrito_invitado';

  const carrito = JSON.parse(localStorage.getItem(key) || '[]');

  this.cantidadCarrito = carrito.length;
}

  irCarrito() {
    this.router.navigate(['/carrito']);
  }
}
