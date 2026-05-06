import { Component, OnInit } from '@angular/core';
import { SupabaseService, Producto } from '../../services/supabase';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
})
export class Admin implements OnInit {

  // FORM
  nombre = '';
  precio: number = 0;
  categoria = '';
  plataforma = '';
  tipo = '';
  oferta = false;
  precio_oferta: number = 0;

  // IMAGEN
  archivo: File | null = null;
  preview: string | null = null;

  //  EDICIÓN
  editando = false;
  idEditar = '';

  //  VALIDACIONES
  errores: any = {};
  errorNombre = '';

  categorias = ['Acción', 'Aventura', 'Deportes', 'Shooter', 'RPG', 'Carreras', 'Lucha', 'Estrategia', 'Terror', 'Multijugador'];
  plataformas = ['PS4', 'PS5', 'Xbox One', 'Xbox Series X/S', 'Nintendo Switch', 'Nintendo Switch 2', 'PS2'];

  tipos = ['Juego', 'Consola', 'Accesorio'];

  constructor(public supabaseService: SupabaseService) {}

  ngOnInit() {
    this.supabaseService.obtenerProductos();
  }

  get productos(): Producto[] {
    return this.supabaseService.productos();
  }

  // Validacion
  validar(): boolean {
    this.errores = {};

    if (!this.nombre) this.errores.nombre = true;
    if (!this.precio || this.precio <= 0) this.errores.precio = true;
    if (!this.categoria) this.errores.categoria = true;
    if (!this.plataforma) this.errores.plataforma = true;
    if (!this.tipo) this.errores.tipo = true;

    if (!this.archivo && !this.editando) this.errores.imagen = true;

    if (this.oferta && (!this.precio_oferta || this.precio_oferta <= 0)) {
      this.errores.precio_oferta = true;
    }

    return Object.keys(this.errores).length === 0;
  }

  // imagen subir
  async subirImagen(): Promise<string> {

  if (!this.archivo) return '';

  const nombreArchivo = `${Date.now()}-${this.archivo.name}`;

  const { data, error } = await this.supabaseService.supabase.storage
    .from('productos')
    .upload(nombreArchivo, this.archivo, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Error subiendo imagen:', error);
    return '';
  }

  //  URL PÚBLICA CORRECTA
  const { data: urlData } = this.supabaseService.supabase.storage
    .from('productos')
    .getPublicUrl(nombreArchivo);

  return urlData.publicUrl;
}

  //crear
  async crear() {
    this.errorNombre = '';

  // 🔍 VALIDAR VACÍO
  if (!this.nombre.trim()) {
    this.errorNombre = 'El nombre es obligatorio';
    return;
  }

  //VALIDAR DUPLICADO
  const existe = this.productos.some(p =>
    p.nombre.toLowerCase().trim() === this.nombre.toLowerCase().trim()
  );

  if (existe) {
    this.errorNombre = 'Este producto ya existe';
    return;
  }

    if (!this.validar()) return;

    let imagenUrl = '';

    if (this.archivo) {
      imagenUrl = await this.subirImagen();
    }

    await this.supabaseService.crearProducto({
      nombre: this.nombre,
      precio: this.precio,
      imagen: imagenUrl,
      categoria: this.categoria,
      plataforma: this.plataforma,
      tipo: this.tipo,
      oferta: this.oferta,
      precio_oferta: this.precio_oferta
    });

    this.limpiar();
  }

  // eliminar
  async eliminar(id: string) {
    await this.supabaseService.eliminarProducto(id);
  }

  // editar
  editar(p: Producto) {
    this.editando = true;
    this.idEditar = p.id;

    this.nombre = p.nombre;
    this.precio = p.precio;
    this.categoria = p.categoria;
    this.plataforma = p.plataforma;
    this.tipo = p.tipo;
    this.oferta = p.oferta;
    this.precio_oferta = p.precio_oferta;

    this.preview = p.imagen;
    this.archivo = null;
  }

  // actualizar
  async actualizar() {

    if (!this.validar()) return;

    let imagenUrl = this.preview;

    if (this.archivo) {
      imagenUrl = await this.subirImagen();
    }

    await this.supabaseService.actualizarProducto(this.idEditar, {
      nombre: this.nombre,
      precio: this.precio,
      imagen: imagenUrl,
      categoria: this.categoria,
      plataforma: this.plataforma,
      tipo: this.tipo,
      oferta: this.oferta,
      precio_oferta: this.precio_oferta
    });

    this.editando = false;
    this.limpiar();
  }

  // file
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.archivo = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.preview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  // limpiar
  limpiar() {
    this.nombre = '';
    this.precio = 0;
    this.categoria = '';
    this.plataforma = '';
    this.tipo = '';
    this.oferta = false;
    this.precio_oferta = 0;

    this.preview = null;
    this.archivo = null;
    this.errores = {};
  }

  trackById(index: number, item: Producto) {
    return item.id;
  }
}