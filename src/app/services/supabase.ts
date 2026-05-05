import { Injectable, signal } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

// ================= PRODUCTO =================
export interface Producto {
  id: string;
  nombre: string;
  precio: number;
  imagen: string;
  categoria: string;
  plataforma: string;
  tipo: string;
  oferta: boolean;
  precio_oferta: number;
}

// ================= PEDIDO =================
export interface Pedido {
  id?: string;
  nombre: string;
  apellido: string;
  celular: string;
  tipo_entrega: string;
  ciudad?: string;
  ci?: string;
}

// ================= DETALLE =================
export interface DetallePedido {
  id?: string;
  pedido_id?: string;
  producto_id: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  supabase = createClient(
    environment.supabaseUrl,
    environment.supabaseKey
  );

  usuario: any = null;
  rol: string = '';

  // 🔥 ESTADO GLOBAL
  productos = signal<Producto[]>([]);

  // ================= AUTH =================

  async registrar(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signUp({ email, password });

    if (data.user) {
      await this.supabase.from('usuarios').insert([{
        id: data.user.id,
        email,
        rol: 'cliente'
      }]);
    }

    return { data, error };
  }

  async login(email: string, password: string) {
    return await this.supabase.auth.signInWithPassword({ email, password });
  }

  async logout() {
    await this.supabase.auth.signOut();
    this.usuario = null;
    this.rol = '';
  }

  async cargarUsuario() {
    const { data } = await this.supabase.auth.getUser();

    if (!data.user) {
      this.usuario = null;
      this.rol = '';
      return;
    }

    this.usuario = data.user;

    const { data: rolData } = await this.supabase
      .from('usuarios')
      .select('rol')
      .eq('id', this.usuario.id)
      .single();

    if (rolData) this.rol = rolData.rol;
  }

  isLoggedIn(): boolean {
    return this.usuario !== null;
  }

  // ================= PRODUCTOS =================

  async obtenerProductos() {
    const { data } = await this.supabase
      .from('productos')
      .select('*');

    this.productos.set(data || []);
  }

  async crearProducto(producto: any) {
    await this.supabase.from('productos').insert([producto]);
    await this.obtenerProductos();
  }

  async eliminarProducto(id: string) {
    await this.supabase.from('productos').delete().eq('id', id);
    await this.obtenerProductos();
  }

  async actualizarProducto(id: string, producto: any) {
    await this.supabase
      .from('productos')
      .update(producto)
      .eq('id', id);

    await this.obtenerProductos();
  }

  // ================= PEDIDOS =================

  async obtenerPedidos() {
    return await this.supabase
      .from('pedidos')
      .select('*')
      .order('fecha', { ascending: false });
  }

  async obtenerDetallePedido(pedidoId: string) {
    return await this.supabase
      .from('detalle_pedido')
      .select('*')
      .eq('pedido_id', pedidoId);
  }

  async obtenerPopulares() {
    return await this.supabase
      .from('detalle_pedido')
      .select('producto_id, nombre, precio');
  }

  // ================= BUSQUEDAS (🔥 NUEVO) =================

  async guardarBusqueda(nombre: string, imagen: string) {
  return await this.supabase
    .from('busquedas')
    .insert([{ nombre, imagen }]);
}

  async obtenerBusquedas() {
    return await this.supabase
      .from('busquedas')
      .select('*')
      .order('fecha', { ascending: false });
  }

  // ================= API EXTERNA (RAWG) =================

  async buscarJuegoAPI(nombre: string) {
    const API_KEY = '79e5c3e0328f444892e002c563417899'; 

    try {
      const res = await fetch(
        `https://api.rawg.io/api/games?key=${API_KEY}&search=${nombre}`
      );

      const data = await res.json();

      return data.results || [];

    } catch (error) {
      console.error('Error API RAWG:', error);
      return [];
    }
  }

}