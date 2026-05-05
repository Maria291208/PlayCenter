import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartConfiguration } from 'chart.js';
import { SupabaseService } from '../../services/supabase';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  templateUrl: './estadisticas.html',
})
export class EstadisticasComponent implements OnInit {

  private supabase = inject(SupabaseService);

  loading = true;

  //  PEDIDOS
  pedidosChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  // BUSQUEDAS
  busquedasChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'top' }
    }
  };

  async ngOnInit() {
    await this.cargarEstadisticas();
  }

  async cargarEstadisticas() {

    //pedidos
    const { data: detalles } = await this.supabase.supabase
      .from('detalle_pedido')
      .select('*');

    const pedidosMap: any = {};

    detalles?.forEach(d => {

      let nombre = d.nombre?.toLowerCase().trim();

      if (!nombre) return;


      if (!pedidosMap[nombre]) {
        pedidosMap[nombre] = 0;
      }

      pedidosMap[nombre] += d.cantidad || 1;
    });

    const topPedidos = Object.entries(pedidosMap)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 6);

    this.pedidosChartData = {
      labels: topPedidos.map((p: any) => p[0]),
      datasets: [
        {
          label: 'Pedidos',
          data: topPedidos.map((p: any) => p[1]),
          backgroundColor: '#22d3ee' // cyan
        }
      ]
    };

    //busquedas
    const { data: busquedas } = await this.supabase.supabase
      .from('busquedas')
      .select('*');

    const busquedasMap: any = {};

    busquedas?.forEach(b => {

      let nombre = b.nombre?.toLowerCase().trim();

      if (!nombre) return;


      if (!busquedasMap[nombre]) {
        busquedasMap[nombre] = 0;
      }

      busquedasMap[nombre] += 1;
    });

    const topBusquedas = Object.entries(busquedasMap)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 6);

    this.busquedasChartData = {
      labels: topBusquedas.map((b: any) => b[0]),
      datasets: [
        {
          label: 'Búsquedas',
          data: topBusquedas.map((b: any) => b[1]),
          backgroundColor: '#a855f7' // morado
        }
      ]
    };

    this.loading = false;
  }
}