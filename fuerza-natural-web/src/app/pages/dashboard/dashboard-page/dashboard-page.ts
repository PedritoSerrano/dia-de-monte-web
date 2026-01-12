import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FincaService } from '../../../services/finca.services';
import { UsuarioService } from '../../../services/usuario.services';
import { ReservaService } from '../../../services/reserva.services';
import { EventoService } from '../../../services/evento.services';
import { ValoracionService } from '../../../services/valoracion.services';
import { Finca } from '../../../models/finca';
import { Usuario } from '../../../models/usuario';
import { Reserva } from '../../../models/reserva';
import { Evento } from '../../../models/evento';
import { Valoracion } from '../../../models/valoracion';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard-page',
  imports: [CommonModule],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage implements OnInit {
  totalFincas = 0;
  totalUsuarios = 0;
  totalReservas = 0;
  totalEventos = 0;
  totalValoraciones = 0;
  fincasRecientes: Finca[] = [];
  reservasRecientes: Reserva[] = [];
  eventosProximos: Evento[] = [];
  loading = false;
  error: string | null = null;

  estadisticas = {
    fincasActivas: 0,
    usuariosActivos: 0,
    reservasPendientes: 0,
    reservasConfirmadas: 0,
    eventosActivos: 0,
    promedioValoraciones: 0
  };

  constructor(
    private fincaService: FincaService,
    private usuarioService: UsuarioService,
    private reservaService: ReservaService,
    private eventoService: EventoService,
    private valoracionService: ValoracionService
  ) {}

  ngOnInit(): void {
    this.cargarDatosGenerales();
  }

  cargarDatosGenerales(): void {
    this.loading = true;
    this.error = null;

    forkJoin({
      fincas: this.fincaService.getAll(),
      usuarios: this.usuarioService.getAll(),
      reservas: this.reservaService.getAll(),
      eventos: this.eventoService.getAll(),
      valoraciones: this.valoracionService.getAll()
    }).subscribe({
      next: (data) => {
        this.totalFincas = data.fincas.length;
        this.totalUsuarios = data.usuarios.length;
        this.totalReservas = data.reservas.length;
        this.totalEventos = data.eventos.length;
        this.totalValoraciones = data.valoraciones.length;

        this.estadisticas.fincasActivas = data.fincas.filter(f => f.estado === 'activo').length;
        this.estadisticas.usuariosActivos = data.usuarios.filter(u => u.estado === 'activo').length;
        this.estadisticas.reservasPendientes = data.reservas.filter(r => r.estado === 'pendiente').length;
        this.estadisticas.reservasConfirmadas = data.reservas.filter(r => r.estado === 'confirmada').length;
        this.estadisticas.eventosActivos = data.eventos.filter(e => e.estado === 'activo').length;
        
        if (data.valoraciones.length > 0) {
          const suma = data.valoraciones.reduce((acc, v) => acc + v.puntuación, 0);
          this.estadisticas.promedioValoraciones = suma / data.valoraciones.length;
        }

        this.fincasRecientes = data.fincas.slice(0, 5);
        this.reservasRecientes = data.reservas.slice(0, 5);
        this.eventosProximos = data.eventos.slice(0, 5);

        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar los datos del dashboard';
        this.loading = false;
        console.error(err);
      }
    });
  }

  recargarDatos(): void {
    this.cargarDatosGenerales();
  }
}
