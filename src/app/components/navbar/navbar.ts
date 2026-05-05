import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SupabaseService } from '../../services/supabase';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.html',
})
export class NavbarComponent  {

  constructor(public supabaseService: SupabaseService, private router: Router) {}


  async salir() {
    await this.supabaseService.logout();
    this.router.navigate(['/login']);
  }
}