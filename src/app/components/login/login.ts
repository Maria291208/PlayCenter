import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
})
export class LoginComponent {

  email: string = '';
  password: string = '';

  constructor(private supabaseService: SupabaseService, private router: Router) {}
  loading = false;

async login() {
  this.loading = true;

  const res = await this.supabaseService.login(this.email, this.password);

  if (res.error) {
    alert(res.error.message);
    this.loading = false;
  } else {
    await this.supabaseService.cargarUsuario();
    this.loading = false;
    this.router.navigate(['/']);
  }
}
errores = {
  email: '',
  password: ''
};

validar(): boolean {
  this.errores = { email: '', password: '' };
  let valido = true;

  // EMAIL
  if (!this.email) {
    this.errores.email = 'El correo es obligatorio';
    valido = false;
  } else if (!this.email.includes('@')) {
    this.errores.email = 'Correo inválido';
    valido = false;
  }

  // PASSWORD
  if (!this.password) {
    this.errores.password = 'La contraseña es obligatoria';
    valido = false;
  } else if (this.password.length < 6) {
    this.errores.password = 'Mínimo 6 caracteres';
    valido = false;
  }

  return valido;
}
irRegistro() {
  this.router.navigate(['/registro']);  
}
}