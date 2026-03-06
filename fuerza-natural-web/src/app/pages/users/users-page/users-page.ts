import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../../../services/usuario.services';
import { AuthService } from '../../../services/auth.services';
import { ValoracionService } from '../../../services/valoracion.services';
import { ReservaService } from '../../../services/reserva.services';
import { Usuario } from '../../../models/usuario';
import { Valoracion } from '../../../models/valoracion';
import { Reserva } from '../../../models/reserva';

@Component({
  selector: 'app-users-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  usuarios: Usuario[] = [];
  valoraciones: Valoracion[] = [];
  reservas: Reserva[] = [];
  
  usuarioSeleccionado: any = null;
  mostrarModalDetalle = false;
  
  mostrarModalEdicion = false;
  usuarioEnEdicion: any = this.usuarioVacio();
  guardando = false;

  loading = false;
  error: string | null = null;
  filtroTexto = '';
  filtroTipo = '';

  constructor(
    private usuarioService: UsuarioService,
    private authService: AuthService,
    private valoracionService: ValoracionService,
    private reservaService: ReservaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarValoraciones();
    this.cargarReservas();
  }

  cerrarSesion(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        localStorage.removeItem('token');
        this.router.navigate(['/']);
      }
    });
  }

  get totalUsuarios(): number { return this.usuarios.length; }
  get usuariosActivos(): number { return this.usuarios.filter(u => this.getEstado(u) === 'activo').length; }
  get propietarios(): number { return this.usuarios.filter(u => this.getTipo(u) === 'propietario').length; }
  get cazadores(): number { return this.usuarios.filter(u => this.getTipo(u) === 'cazador').length; }

  get usuariosFiltrados(): Usuario[] {
    return this.usuarios.filter(u => {
      const nombre = this.getNombre(u);
      const apellidos = this.getApellidos(u);
      const email = u.email || '';
      
      const matchTexto = !this.filtroTexto || 
        nombre.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        apellidos.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        email.toLowerCase().includes(this.filtroTexto.toLowerCase());
      
      const tipo = this.getTipo(u);
      const matchTipo = !this.filtroTipo || tipo === this.filtroTipo;
      
      return matchTexto && matchTipo;
    });
  }

  cargarUsuarios(): void {
    this.loading = true;
    this.error = null;
    this.usuarioService.getAll().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar los usuarios';
        this.loading = false;
        console.error('❌ Error:', err);
      }
    });
  }

  cargarValoraciones(): void {
    this.valoracionService.getAll().subscribe({
      next: (data) => { this.valoraciones = data; },
      error: (err) => console.error('❌ Error al cargar valoraciones:', err)
    });
  }

  cargarReservas(): void {
    this.reservaService.getAll().subscribe({
      next: (data) => { this.reservas = data; },
      error: (err) => console.error('❌ Error al cargar reservas:', err)
    });
  }

  verDetalle(id: number): void {
    const user = this.usuarios.find(u => u.id === id);
    if (user) {
      this.usuarioSeleccionado = { ...user };
      this.mostrarModalDetalle = true;
    }
  }

  cerrarModalDetalle(): void {
    this.mostrarModalDetalle = false;
    this.usuarioSeleccionado = null;
  }

  editarUsuario(id: number): void {
    const user = this.usuarios.find(u => u.id === id);
    if (user) {
      this.usuarioEnEdicion = { ...user };
      this.usuarioEnEdicion.nombre = this.getNombre(user);
      this.usuarioEnEdicion.tipo = this.getTipo(user);
      this.mostrarModalEdicion = true;
    }
  }

  cerrarModalEdicion(): void {
    this.mostrarModalEdicion = false;
    this.usuarioEnEdicion = this.usuarioVacio();
  }

  guardarEdicion(): void {
    if (!this.usuarioEnEdicion.id) return;
    
    this.guardando = true;

    const datosParaLaravel = { ...this.usuarioEnEdicion };

    if (datosParaLaravel.nombre) {
      datosParaLaravel.name = datosParaLaravel.nombre;
    }
    
    if (datosParaLaravel.tipo) {
      datosParaLaravel.role = datosParaLaravel.tipo;
    }

    this.usuarioService.update(this.usuarioEnEdicion.id, datosParaLaravel).subscribe({
      next: () => {
        this.cargarUsuarios(); 
        this.cerrarModalEdicion();
        this.guardando = false;
      },
      error: (err) => {
        this.error = 'Error al actualizar el usuario. Revisa la consola.';
        this.guardando = false;
        console.error('❌ Error de Laravel al guardar:', err);
      }
    });
  }

  cambiarEstado(id: number, nuevoEstado: 'activo' | 'suspendido' | 'inactivo'): void {
    const user = this.usuarios.find(u => u.id === id);
    if (!user) return;

    const accion = nuevoEstado === 'suspendido' ? 'suspender' : 'activar';
    if (confirm(`¿Estás seguro de que deseas ${accion} a este usuario?`)) {
      const usuarioActualizado = { ...user, estado: nuevoEstado };
      this.usuarioService.update(id, usuarioActualizado).subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => {
          this.error = `Error al ${accion} el usuario`;
          console.error(err);
        }
      });
    }
  }

  eliminarUsuario(id: number): void {
    if (confirm('¿Estás seguro de eliminar permanentemente a este usuario? Esta acción no se puede deshacer.')) {
      this.usuarioService.deleteConRevocacion(id).subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => {
          this.error = 'Error al eliminar el usuario';
          console.error(err);
        }
      });
    }
  }

  getInitials(nombre: string, apellidos: string): string {
    const n = nombre || '';
    const a = apellidos || '';
    if (!n && !a) return '?';
    return (n[0] || '') + (a[0] || '');
  }

  getNombre(usuario: any): string {
    if (!usuario) return '';
    return usuario.nombre || usuario.name || 'Sin nombre';
  }

  getApellidos(usuario: any): string {
    if (!usuario) return '';
    return usuario.apellidos || '';
  }

  getTelefono(usuario: any): string {
    if (!usuario) return '';
    return usuario.telefono || '';
  }

  getTipo(usuario: any): string {
    if (!usuario) return '';
    return usuario.tipo || usuario.role || 'usuario';
  }

  getFechaRegistro(usuario: any): string {
    if (!usuario) return '';
    return usuario.fecha_registro || usuario.created_at || '';
  }

  getEstado(usuario: any): string {
    if (!usuario) return '';
    return usuario.estado || 'activo';
  }

  getNumeroReservas(usuario: any): number {
    if (!usuario?.id) return 0;
    return this.reservas.filter(r => r.id_usuario === usuario.id).length;
  }

  getEstadoClass(estado: string): string {
    const estadoMap: {[key: string]: string} = {
      'activo': 'badge-active',
      'suspendido': 'badge-suspended',
      'inactivo': 'badge-suspended'
    };
    return estadoMap[estado] || 'badge-active';
  }

  getCalificacionPromedio(usuario: any): number | null {
    if (!usuario?.id) return null;
    const uid = usuario.id;

    const vals = this.valoraciones.filter((v: any) => {
      const idUsuario = v.id_usuario ?? v.user_id ?? v.usuario_id ?? v.id_user;
      if (idUsuario !== undefined && idUsuario !== null) {
        return Number(idUsuario) === Number(uid);
      }
      const idReserva = v.id_reserva ?? v.reserva_id;
      if (idReserva !== undefined && idReserva !== null) {
        const reserva = this.reservas.find((r: any) => Number(r.id) === Number(idReserva));
        const idUsuarioReserva = reserva?.id_usuario ?? (reserva as any)?.user_id;
        return idUsuarioReserva !== undefined && Number(idUsuarioReserva) === Number(uid);
      }
      return false;
    });

    if (!vals.length) return null;
    const suma = vals.reduce((acc: number, v: any) => {
      const puntos = v.puntuacion ?? v.calificacion ?? v.rating ?? v.score ?? 0;
      return acc + Number(puntos);
    }, 0);
    return Math.round((suma / vals.length) * 10) / 10;
  }

  private usuarioVacio(): any {
    return { email: '', estado: 'activo' };
  }
}