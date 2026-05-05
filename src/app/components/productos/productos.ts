import { Component, OnInit, signal } from '@angular/core';
import { SupabaseService, Producto } from '../../services/supabase';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './productos.html',
})
export class ProductosComponent implements OnInit {

  //INPUT
  busqueda: string = '';
  filtroPlataforma: string = 'todos';
  filtroCategoria: string = 'todos';
filtroTipo: string = 'todos';

  productosFiltrados = signal<Producto[]>([]);
  resultadosAPI = signal<any[]>([]);
  mensaje = signal<string>('');
  mostrarMensaje = signal<boolean>(false);

  private bloqueBusqueda = false;
  private bloqueSeleccion = false;

  constructor(
    public supabaseService: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.supabaseService.obtenerProductos();

    // carga inicial correcta
    this.productosFiltrados.set(this.productos);
  }

  // obtener productos del service 
  get productos(): Producto[] {
    return this.supabaseService.productos() || [];
  }

  // BUSCAR
  async buscar() {

    if (this.bloqueBusqueda) return;
    this.bloqueBusqueda = true;

    if (!this.busqueda.trim()) {
      this.bloqueBusqueda = false;
      return;
    }

    this.mostrarMensaje.set(false);
    this.resultadosAPI.set([]);

    const texto = this.busqueda.toLowerCase();

    // LOCAL
    const local = this.productos.filter(p =>
      p.nombre.toLowerCase().includes(texto)
    );

    if (local.length > 0) {
      this.productosFiltrados.set(local);
      this.bloqueBusqueda = false;
      return;
    }

    // API
    const api = await this.supabaseService.buscarJuegoAPI(this.busqueda);

    if (api && api.length > 0) {
      this.resultadosAPI.set(api);
      this.productosFiltrados.set([]);
      this.mensaje.set('No tenemos este producto, pero mira estos juegos 🎮');
    } else {
      this.resultadosAPI.set([]);
      this.productosFiltrados.set([]);
      this.mensaje.set('No encontramos ese producto 👀');
    }

    this.bloqueBusqueda = false;
  }

  // SELECCIONAR JUEGO
  async seleccionarJuegoAPI(game: any) {

    if (this.bloqueSeleccion) return;
    this.bloqueSeleccion = true;

    await this.supabaseService.guardarBusqueda(
      game.name,
      game.background_image
    );

    this.mensaje.set('Gracias 🙌, tomaremos en cuenta este juego');
    this.mostrarMensaje.set(true);
    this.resultadosAPI.set([]);

    // desbloqueo rápido (no visible)
    setTimeout(() => {
      this.bloqueSeleccion = false;
    }, 100);
  }

  //  VOLVER
  volverCatalogo() {
    this.busqueda = '';
    this.resultadosAPI.set([]);
    this.productosFiltrados.set(this.productos);
    this.mostrarMensaje.set(false);
  }

  //  CARRITO
  agregarCarrito(producto: Producto) {

    if (!this.supabaseService.isLoggedIn()) {
      alert('Debes iniciar sesión');
      this.router.navigate(['/login']);
      return;
    }
    const user = this.supabaseService.usuario;

const key = user ? `carrito_${user.id}` : 'carrito_invitado';

let carrito = JSON.parse(localStorage.getItem(key) || '[]');

carrito.push(producto);

localStorage.setItem(key, JSON.stringify(carrito));
alert('Producto agregado');

window.dispatchEvent(new Event('storage'));


    
  }
  productoFiltrados(): Producto[] {
  return this.productos.filter(p => {

    const coincideBusqueda =
      p.nombre.toLowerCase().includes(this.busqueda.toLowerCase());

    const coincidePlataforma =
      this.filtroPlataforma === 'todos' || p.plataforma === this.filtroPlataforma;

    const coincideCategoria =
      this.filtroCategoria === 'todos' || p.categoria === this.filtroCategoria;

    const coincideTipo =
      this.filtroTipo === 'todos' || p.tipo === this.filtroTipo;

    return coincideBusqueda && coincidePlataforma && coincideCategoria && coincideTipo;
  });
}

  // BOTÓN ACTIVO
  esActivo(valor: string): boolean {
    return this.filtroPlataforma === valor;
  }

  trackById(index: number, item: Producto) {
    return item.id;
  }
}