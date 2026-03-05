import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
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
  
  fincasPopulares: Finca[] = [];
  reservasRecientes: Reserva[] = [];
  eventosProximos: Evento[] = [];
  
  fincasStats = new Map<number, { reservas: number, ingresos: number }>();
  
  // Variables calculadas reales para la vista
  ingresosMes = 0;
  crecimientoFincas = '+0 este mes';
  crecimientoReservas = '+0% vs mes anterior';
  nuevosUsuarios = '+0 nuevos este mes';
  crecimientoIngresos = '+0% vs mes anterior';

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
      valoraciones: this.valoracionService.getAll().pipe(catchError(() => of([])))
    }).subscribe({
      next: (data) => {
        // 1. Totales Reales
        this.totalFincas = data.fincas.length;
        this.totalUsuarios = data.usuarios.length;
        this.totalReservas = data.reservas.length;
        this.totalEventos = data.eventos.length;

        // 2. Estadísticas generales
        this.estadisticas.fincasActivas = data.fincas.filter(f => f.estado === 'activo').length;
        this.estadisticas.usuariosActivos = data.usuarios.filter(u => u.estado === 'activo').length;
        this.estadisticas.reservasPendientes = data.reservas.filter(r => r.estado === 'pendiente').length;
        
        const reservasConfirmadas = data.reservas.filter(r => r.estado === 'confirmada');
        this.estadisticas.reservasConfirmadas = reservasConfirmadas.length;
        
        if (data.valoraciones.length > 0) {
          const suma = data.valoraciones.reduce((acc, v) => acc + v.puntuacion, 0);
          this.estadisticas.promedioValoraciones = suma / data.valoraciones.length;
        }

        // --- INICIO LÓGICA DE CRECIMIENTO DINÁMICO ---
        const now = new Date();
        const mesActual = now.getMonth();
        const anioActual = now.getFullYear();
        const mesAnterior = mesActual === 0 ? 11 : mesActual - 1;
        const anioAnterior = mesActual === 0 ? anioActual - 1 : anioActual;

        // Usa fecha_reserva como fecha base (campo de negocio)
        const esDeEsteMes = (fecha: string) => {
          if (!fecha) return false;
          const d = new Date(fecha);
          return d.getMonth() === mesActual && d.getFullYear() === anioActual;
        };
        const esDelMesAnterior = (fecha: string) => {
          if (!fecha) return false;
          const d = new Date(fecha);
          return d.getMonth() === mesAnterior && d.getFullYear() === anioAnterior;
        };

        // Fincas nuevas
        const fincasMes = data.fincas.filter(f => esDeEsteMes((f as any).created_at)).length;
        this.crecimientoFincas = `+${fincasMes} nuevas este mes`;

        // Usuarios nuevos
        const usuariosMes = data.usuarios.filter(u => esDeEsteMes((u as any).created_at)).length;
        this.nuevosUsuarios = `+${usuariosMes} nuevos este mes`;

        // Crecimiento Reservas (%)
        const resMesActual = data.reservas.filter(r => esDeEsteMes((r as any).fecha_reserva)).length;
        const resMesAnterior = data.reservas.filter(r => esDelMesAnterior((r as any).fecha_reserva)).length;
        this.crecimientoReservas = this.calcularPorcentaje(resMesActual, resMesAnterior);

        // --- LÓGICA DE INGRESOS Y TOP FINCAS ---
        this.fincasStats.clear();
        this.ingresosMes = 0;
        let ingresosMesPasado = 0;

        data.fincas.forEach(f => {
          if (f.id) this.fincasStats.set(f.id, { reservas: 0, ingresos: 0 });
        });

        reservasConfirmadas.forEach(reserva => {
          const evento = data.eventos.find(e => e.id === reserva.id_evento);
          if (evento) {
            const precio = Number(evento.precio) || 0;
            // Ingresos este mes por fecha_reserva
            if (esDeEsteMes((reserva as any).fecha_reserva)) {
              this.ingresosMes += precio;
            } else if (esDelMesAnterior((reserva as any).fecha_reserva)) {
              ingresosMesPasado += precio;
            }

            // Sumar a la finca específica para el Top 5
            const idFinca = evento.id_finca;
            if (idFinca && this.fincasStats.has(idFinca)) {
              const stats = this.fincasStats.get(idFinca)!;
              stats.reservas += 1;
              stats.ingresos += precio;
            }
          }
        });

        // Si no hay datos del mes actual, mostrar total acumulado de confirmadas
        if (this.ingresosMes === 0 && reservasConfirmadas.length > 0) {
          this.ingresosMes = reservasConfirmadas.reduce((acc, r) => {
            const ev = data.eventos.find(e => e.id === r.id_evento);
            return acc + (Number(ev?.precio) || 0);
          }, 0);
        }

        // Crecimiento Ingresos (%)
        this.crecimientoIngresos = this.calcularPorcentaje(this.ingresosMes, ingresosMesPasado);

        // Top 5 Fincas Populares (ordenadas por número de reservas)
        this.fincasPopulares = [...data.fincas].sort((a, b) => {
          const resA = this.fincasStats.get(a.id!)?.reservas || 0;
          const resB = this.fincasStats.get(b.id!)?.reservas || 0;
          return resB - resA;
        }).slice(0, 5);

        // 5 Reservas más recientes por fecha_reserva
        this.reservasRecientes = [...data.reservas]
          .sort((a, b) => new Date((b as any).fecha_reserva).getTime() - new Date((a as any).fecha_reserva).getTime())
          .slice(0, 5);

        this.eventosProximos = data.eventos;

        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar los datos del dashboard';
        this.loading = false;
        console.error('❌ Error al cargar datos:', err);
      }
    });
  }

  // Helper matemático para calcular los % de crecimiento
  calcularPorcentaje(actual: number, anterior: number): string {
    if (anterior === 0) {
      return actual > 0 ? '+100% vs mes anterior' : '0% vs mes anterior';
    }
    const porcentaje = ((actual - anterior) / anterior) * 100;
    const signo = porcentaje > 0 ? '+' : '';
    return `${signo}${porcentaje.toFixed(1)}% vs mes anterior`;
  }

  // --- Métodos del HTML ---
  obtenerNombreEvento(eventoId: number): string {
    const evento = this.eventosProximos.find(e => e.id === eventoId);
    return evento ? evento.titulo : 'Evento';
  }

  obtenerTipoEvento(eventoId: number): string {
    const evento = this.eventosProximos.find(e => e.id === eventoId);
    return evento ? evento.tipo : '';
  }

  obtenerPrecioEvento(eventoId: number): number {
    const evento = this.eventosProximos.find(e => e.id === eventoId);
    return Number(evento?.precio) || 0;
  }

  obtenerFechaEvento(eventoId: number): string {
    const evento = this.eventosProximos.find(e => e.id === eventoId);
    return evento ? evento.fecha_inicio : '';
  }

  obtenerNombreFinca(fincaId: number): string {
    const finca = this.fincasPopulares.find(f => f.id === fincaId);
    return finca ? finca.nombre : 'Finca';
  }

  obtenerReservasFinca(fincaId: number): number {
    return this.fincasStats.get(fincaId)?.reservas || 0;
  }

  obtenerIngresosFinca(fincaId: number): number {
    return this.fincasStats.get(fincaId)?.ingresos || 0;
  }

  recargarDatos(): void {
    this.cargarDatosGenerales();
  }
}