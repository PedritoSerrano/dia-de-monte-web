import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.services';
import { ReservaService } from '../../../services/reserva.services';

@Component({
  selector: 'app-barra',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './barra.html',
  styleUrl: './barra.css',
})
export class Barra implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private reservas = inject(ReservaService);

  protected pendientes = this.reservas.pendientes;
  protected nombre: string = this.auth.getUser()?.nombre_comercial || this.auth.getUser()?.name || 'Mi cuenta';
  protected enlaces = [
    { ruta: '/dashboard', texto: 'Inicio', icono: 'ph-house' },
    { ruta: '/reservas', texto: 'Reservas', icono: 'ph-tray' },
    { ruta: '/calendario', texto: 'Calendario', icono: 'ph-calendar-dots' },
    { ruta: '/gestion-fincas', texto: 'Fincas', icono: 'ph-tree-evergreen' },
    ...(this.auth.isAdmin() ? [{ ruta: '/usuarios', texto: 'Usuarios', icono: 'ph-users' }] : []),
  ];

  ngOnInit(): void {
    // Inicio y Reservas ya las piden: aquí solo hace falta en las demás páginas.
    if (!/dashboard|reservas/.test(this.router.url)) {
      this.reservas.getAll().subscribe({ error: () => undefined });
    }
  }

  protected cerrarSesion(): void {
    const salir = () => {
      this.auth.clearLocalSession();
      this.router.navigate(['/entrar']);
    };
    this.auth.logout().subscribe({ next: salir, error: salir });
  }
}
