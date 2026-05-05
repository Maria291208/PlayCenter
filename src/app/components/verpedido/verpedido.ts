import { Component, OnInit } from '@angular/core';
import { SupabaseService, Pedido, DetallePedido } from '../../services/supabase';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-verpedido',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verpedido.html',
})
export class VerpedidoComponent implements OnInit {

  pedidos: Pedido[] = [];
  detalles: { [key: string]: DetallePedido[] } = {};

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    const res = await this.supabaseService.obtenerPedidos();
    this.pedidos = res.data || [];
  }

  async verDetalle(pedidoId: string) {
    if (this.detalles[pedidoId]) return;

    const res = await this.supabaseService.obtenerDetallePedido(pedidoId);
    this.detalles[pedidoId] = res.data || [];
  }
  enviarWhatsApp(p: any) {

  const numero = '591' + p.celular;

  const mensaje = encodeURIComponent(
    `Hola ${p.nombre}, tu pedido está en proceso 🎮`
  );

  const url = `https://wa.me/${numero}?text=${mensaje}`;

  window.open(url, '_blank');
}
}