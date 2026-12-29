import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Usuario } from '../../../models/usuario';
import { Valoracion } from '../../../models/valoracion';
import { AuthService } from '../../../services/auth.services';
import { ReservaService } from '../../../services/reserva.services';
import { UsuarioService } from '../../../services/usuario.services';
import { ValoracionService } from '../../../services/valoracion.services';
import { Avisos } from '../../../shared/avisos/avisos.service';
import { Ventana } from '../../../shared/ventana/ventana';

@Component({
  selector: 'app-users-page',
  imports: [DatePipe, DecimalPipe, FormsModule, TitleCasePipe, Ventana],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  private usuarioService = inject(UsuarioService);
  private valoracionService = inject(ValoracionService);
  private reservaService = inject(ReservaService);
  private avisos = inject(Avisos);

  readonly filtros = [
    { valor: '', texto: 'Todos' },
    { valor: 'cazador', texto: 'Cazadores' },
    { valor: 'propietario', texto: 'Propietarios' },
    { valor: 'visitante', texto: 'Visitantes' },
    { valor: 'admin', texto: 'Administradores' },
  ];
  /** Un administrador no puede bloquearse ni borrarse a sí mismo. */
  readonly miId: number | undefined = inject(AuthService).getUser()?.id;

  usuarios: Usuario[] = [];
  reservasPorUsuario = new Map<number, number>();
  notaPorUsuario = new Map<number, number>();
  enEdicion: Usuario | null = null;
  loading = true;
  guardando = false;
  error: string | null = null;
  errorEdicion: string | null = null;
  filtroTexto = '';
  filtroTipo = '';

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarActividad();
  }

  get usuariosFiltrados(): Usuario[] {
    const texto = this.filtroTexto.trim().toLowerCase();

    return this.usuarios.filter((u) =>
      (!this.filtroTipo || u.role === this.filtroTipo)
      && (!texto || `${this.nombreCompleto(u)} ${u.email}`.toLowerCase().includes(texto)));
  }

  contar(tipo: string): number {
    return tipo ? this.usuarios.filter((u) => u.role === tipo).length : this.usuarios.length;
  }

  nombreCompleto(usuario: Usuario): string {
    return [usuario.name, usuario.apellidos].filter(Boolean).join(' ');
  }

  iniciales(usuario: Usuario): string {
    return this.nombreCompleto(usuario).split(' ').slice(0, 2).map((p) => p[0]).join('');
  }

  cargarUsuarios(): void {
    this.usuarioService.getAll().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.loading = false;
      },
      error: () => {
        this.error = 'No se han podido cargar los usuarios.';
        this.loading = false;
      },
    });
  }

  private cargarActividad(): void {
    forkJoin({ reservas: this.reservaService.getAll(), valoraciones: this.valoracionService.getAll() }).subscribe({
      next: ({ reservas, valoraciones }) => {
        for (const { id_usuario } of reservas) {
          if (!id_usuario) continue;
          this.reservasPorUsuario.set(id_usuario, (this.reservasPorUsuario.get(id_usuario) ?? 0) + 1);
        }
        this.notaPorUsuario = this.calcularNotas(valoraciones);
      },
      error: () => (this.error = 'No se ha podido cargar la actividad de los usuarios.'),
    });
  }

  private calcularNotas(valoraciones: Valoracion[]): Map<number, number> {
    const notas = new Map<number, number[]>();
    for (const v of valoraciones) {
      notas.set(v.id_usuario, [...(notas.get(v.id_usuario) ?? []), v.puntuacion]);
    }
    return new Map([...notas].map(([id, n]) => [id, n.reduce((a, b) => a + b, 0) / n.length]));
  }

  abrirEdicion(usuario: Usuario): void {
    this.errorEdicion = null;
    this.enEdicion = { ...usuario };
  }

  guardarEdicion(): void {
    const u = this.enEdicion;
    if (!u?.id) return;

    this.guardando = true;
    this.errorEdicion = null;
    this.usuarioService.update(u.id, {
      name: u.name, apellidos: u.apellidos, email: u.email, telefono: u.telefono, role: u.role, estado: u.estado,
    }).subscribe({
      next: () => {
        this.guardando = false;
        this.enEdicion = null;
        this.avisos.decir('Usuario actualizado.');
        this.cargarUsuarios();
      },
      error: (err) => {
        const errores = Object.values(err.error?.errors ?? {}) as string[][];
        this.errorEdicion = err.error?.message ?? errores[0]?.[0] ?? 'No se han podido guardar los cambios.';
        this.guardando = false;
      },
    });
  }

  async cambiarEstado(usuario: Usuario, estado: 'activo' | 'suspendido'): Promise<void> {
    const suspender = estado === 'suspendido';
    const seguro = await this.avisos.confirmar(
      suspender ? `¿Suspender a ${usuario.name}?` : `¿Reactivar a ${usuario.name}?`,
      suspender ? 'Se cerrarán sus sesiones y no podrá entrar hasta que lo reactives.' : 'Podrá volver a entrar con su contraseña.',
      suspender ? 'Suspender' : 'Reactivar',
    );
    if (!seguro) return;

    this.usuarioService.update(usuario.id!, { estado }).subscribe({
      next: () => {
        usuario.estado = estado;
        this.avisos.decir(suspender ? 'Cuenta suspendida.' : 'Cuenta reactivada.');
      },
      error: (err) => (this.error = err.error?.message ?? 'No se ha podido cambiar el estado.'),
    });
  }

  async eliminarUsuario(usuario: Usuario): Promise<void> {
    const seguro = await this.avisos.confirmar(
      `¿Eliminar a ${usuario.name}?`,
      'Se cancelarán sus reservas y se borrarán sus reseñas y fincas. No se puede deshacer.',
      'Eliminar',
    );
    if (!seguro) return;

    this.usuarioService.delete(usuario.id!).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter((u) => u.id !== usuario.id);
        this.avisos.decir('Usuario eliminado.');
      },
      error: (err) => (this.error = err.error?.message ?? 'No se ha podido eliminar el usuario.'),
    });
  }
}
