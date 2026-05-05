import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './registro.html',
})
export class RegistroComponent {

  email: string = '';
  password: string = '';
  mensaje = '';
tipoMensaje: 'ok' | 'error' | '' = '';

  constructor(private supabaseService: SupabaseService, private router: Router) {}

  async registrar() {

  if (!this.validar()) return;

  const res = await this.supabaseService.registrar(this.email, this.password);

  if (res.error) {
    this.tipoMensaje = 'error';
    this.mensaje = res.error.message;
  } else {
    this.tipoMensaje = 'ok';
    this.mensaje = 'Registro exitoso, ahora inicia sesión';

    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 1500);
  }
}
  irLogin() {
  this.router.navigate(['/login']);
}
errores = {
  email: '',
  password: ''
};

validar(): boolean {
  this.errores = { email: '', password: '' };
  let valido = true;

  if (!this.email) {
    this.errores.email = 'El correo es obligatorio';
    valido = false;
  } else if (!this.email.includes('@')) {
    this.errores.email = 'Correo inválido';
    valido = false;
  }

  if (!this.password) {
    this.errores.password = 'La contraseña es obligatoria';
    valido = false;
  } else if (this.password.length < 6) {
    this.errores.password = 'Mínimo 6 caracteres';
    valido = false;
  }

  return valido;
}


}