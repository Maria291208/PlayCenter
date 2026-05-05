import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-pedido-exito',
  imports: [],
  templateUrl: './pedido-exito.html',
  styleUrl: './pedido-exito.css',
})
export class PedidoExito {
  constructor(private router: Router) {}

  volver() {
    this.router.navigate(['/productos']);
  }
}
