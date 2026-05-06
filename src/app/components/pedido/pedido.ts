import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService, Pedido, DetallePedido, Producto } from '../../services/supabase';
import { Router } from '@angular/router';
@Component({
  selector: 'app-pedido',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedido.html',
})
export class PedidoComponent implements OnInit {

  // 🔹 FORM
  nombre = '';
  apellido = '';
  celular = '';

  tipoEntrega = 'local';

  ci = '';
  ciudad = '';

  // 🔹 UI
  loading = false;
  enviado = false;

  //CARRITO
  carrito: Producto[] = [];
  total = 0;

  constructor(private supabaseService: SupabaseService, private router: Router) {}

  //CARGAR CARRITO
  ngOnInit() {

  if (typeof window !== 'undefined') {

    const user = this.supabaseService.usuario;

    const key = user ? `carrito_${user.id}` : 'carrito_invitado';

    this.carrito = JSON.parse(localStorage.getItem(key) || '[]');

    this.calcularTotal();
  }
}

  //TOTAL
  calcularTotal() {
    this.total = this.carrito.reduce((sum, p) =>
      sum + (p.oferta ? p.precio_oferta : p.precio), 0);
  }

  //VALIDAR CELULAR (Bolivia)
  validarCelular(): boolean {
    return /^[67]\d{7}$/.test(this.celular);
  }

  //VALIDAR CI
  validarCI(): boolean {
    return /^\d{5,10}$/.test(this.ci);
  }

  //VALIDACIÓN 
  formularioValido(): boolean {

    if (!this.nombre || !this.apellido || !this.celular) return false;

    if (!this.validarCelular()) return false;

    if (this.tipoEntrega === 'envio') {
      if (!this.ci || !this.ciudad) return false;
      if (!this.validarCI()) return false;
    }

    return true;
  }
  async enviarPedido() {

  if (!this.formularioValido()) return;

  this.loading = true;

  const user = this.supabaseService.usuario;
  const key = user ? `carrito_${user.id}` : 'carrito_invitado';

  let carrito: Producto[] = JSON.parse(localStorage.getItem(key) || '[]');

  // 🔴 VALIDAR CARRITO
  if (carrito.length === 0) {
    alert('Carrito vacío');
    this.loading = false;
    return;
  }

  try {

    // 🔹 CREAR PEDIDO
    const pedido: Pedido = {
      nombre: this.nombre,
      apellido: this.apellido,
      celular: this.celular,
      tipo_entrega: this.tipoEntrega,
      ciudad: this.tipoEntrega === 'envio' ? this.ciudad : undefined,
      ci: this.tipoEntrega === 'envio' ? this.ci : undefined
    };

    const { data, error } = await this.supabaseService.supabase
      .from('pedidos')
      .insert([pedido])
      .select();

    if (error || !data) {
      throw error;
    }

    const pedidoId = data[0].id;

    // 🔹 DETALLE PEDIDO
    const detalles: DetallePedido[] = carrito.map(p => ({
      pedido_id: pedidoId,
      producto_id: p.id,
      nombre: p.nombre,
      precio: p.oferta ? p.precio_oferta : p.precio,
      cantidad: 1
    }));

    const { error: errorDetalle } = await this.supabaseService.supabase
      .from('detalle_pedido')
      .insert(detalles);

    if (errorDetalle) {
      throw errorDetalle;
    }

    // 🔥 LIMPIAR CARRITO CORRECTAMENTE
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key); // ✅ CORRECTO
    }

    // 🔥 LIMPIAR ESTADO LOCAL (IMPORTANTE)
    this.carrito = [];
    this.total = 0;

    // 🔥 ACTUALIZAR ICONO CARRITO (si tienes navbar)
    window.dispatchEvent(new Event('storage'));

    this.loading = false;

    // 🚀 REDIRECCIÓN
    this.router.navigate(['/pedido-exito']);

  } catch (err) {
    console.error(err);
    alert('Error al procesar pedido');
    this.loading = false;
  }
}
  departamentos = [
  'La Paz',
  'Cochabamba',
  'Santa Cruz',
  'Oruro',
  'Potosí',
  'Sucre',
  'Trinidad',
  'Cobija'
];

errores = {
  nombre: '',
  apellido: '',
  celular: '',
  ciudad: '',
  ci: ''
};

validarFormulario(): boolean {

  this.errores = {
    nombre: '',
    apellido: '',
    celular: '',
    ciudad: '',
    ci: ''
  };

  let valido = true;

  if (!this.nombre) {
    this.errores.nombre = 'Nombre obligatorio';
    valido = false;
  }

  if (!this.apellido) {
    this.errores.apellido = 'Apellido obligatorio';
    valido = false;
  }

  if (!this.celular) {
    this.errores.celular = 'Celular obligatorio';
    valido = false;
  } else if (!/^7\d{7}$/.test(this.celular)) {
    this.errores.celular = 'Formato inválido (7XXXXXXXX)';
    valido = false;
  }

  if (this.tipoEntrega === 'envio') {

    if (!this.ciudad) {
      this.errores.ciudad = 'Selecciona un departamento';
      valido = false;
    }

    if (!this.ci) {
      this.errores.ci = 'CI obligatorio';
      valido = false;
    }
  }

  return valido;
}
}