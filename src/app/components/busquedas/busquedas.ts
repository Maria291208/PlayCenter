import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-busquedas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './busquedas.html',
})
export class BusquedasComponent implements OnInit {

  busquedas: any[] = [];
  loading = true;

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    await this.cargarBusquedas();
  }

  async cargarBusquedas() {
    const res = await this.supabaseService.obtenerBusquedas();
    this.busquedas = res.data || [];
    this.loading = false;
  }

}