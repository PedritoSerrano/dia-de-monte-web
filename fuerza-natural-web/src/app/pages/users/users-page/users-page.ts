import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../../services/usuario.services';
import { Usuario } from '../../../models/usuario';

@Component({
  selector: 'app-users-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  usuarios: Usuario[] = [];
  usuarioSeleccionado: Usuario | null = null;
  mostrarModal = false;
  loading = false;
  error: string | null = null;
  filtroTexto = '';
  filtroTipo = '';
  private valoracionesCache = new Map<number, number>();

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  get totalUsuarios(): number {
    return this.usuarios.length;
  }

  get usuariosActivos(): number {
    return this.usuarios.filter(u => u.estado === 'activo').length;
  }

  get propietarios(): number {
    return this.usuarios.filter(u => u.tipo === 'propietario' || u.role === 'propietario').length;
  }

  get cazadores(): number {
    return this.usuarios.filter(u => u.tipo === 'cazador' || u.role === 'cazador').length;
  }

  get usuariosFiltrados(): Usuario[] {
    return this.usuarios.filter(u => {
      const nombre = u.nombre || u.name || '';
      const apellidos = u.apellidos || '';
      const email = u.email || '';
      
      const matchTexto = !this.filtroTexto || 
        nombre.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        apellidos.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        email.toLowerCase().includes(this.filtroTexto.toLowerCase());
      
      const tipo = u.tipo || u.role;
      const matchTipo = !this.filtroTipo || tipo === this.filtroTipo;
      
      return matchTexto && matchTipo;
    });
  }

  getInitials(nombre: string, apellidos: string): string {
    const n = nombre || '';
    const a = apellidos || '';
    if (!n && !a) return '?';
    return (n[0] || '') + (a[0] || '');
  }

  getNombre(usuario: Usuario): string {
    return usuario.nombre || usuario.name || 'Sin nombre';
  }

  getApellidos(usuario: Usuario): string {
    return usuario.apellidos || '';
  }

  getTipo(usuario: Usuario): string {
    return usuario.tipo || usuario.role || 'usuario';
  }

  getFechaRegistro(usuario: Usuario): string {
    return usuario.fecha_registro || usuario.created_at || '';
  }

  getEstado(usuario: Usuario): string {
    return usuario.estado || 'activo';
  }

  getEstadoClass(estado: string): string {
    const estadoMap: {[key: string]: string} = {
      'activo': 'badge-active',
      'suspendido': 'badge-suspended',
      'inactivo': 'badge-suspended'
    };
    return estadoMap[estado] || 'badge-active';
  }

  getCalificacionPromedio(usuario: Usuario): number {
    // Usamos cache para que la valoración no cambie en cada render
    if (!usuario.id) return 4.0;
    
    if (!this.valoracionesCache.has(usuario.id)) {
      // Generamos una valoración fija basada en el ID del usuario
      const valoracion = 3.5 + ((usuario.id % 15) / 10);
      this.valoracionesCache.set(usuario.id, valoracion);
    }
    
    return this.valoracionesCache.get(usuario.id) || 4.0;
  }

  cargarUsuarios(): void {
    this.loading = true;
    this.error = null;
    this.usuarioService.getAll().subscribe({
      next: (data) => {
        console.log('📊 Usuarios cargados:', data);
        this.usuarios = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar los usuarios';
        this.loading = false;
        console.error('❌ Error al cargar usuarios:', err);
      }
    });
  }

  verDetalle(id: number): void {
    console.log('👁️ Viendo detalle del usuario:', id);
    this.usuarioService.getById(id).subscribe({
      next: (data) => {
        console.log('📋 Detalles cargados:', data);
        this.usuarioSeleccionado = data;
        this.mostrarModal = true;
      },
      error: (err) => {
        this.error = 'Error al cargar el usuario';
        console.error('❌ Error al cargar detalles:', err);
      }
    });
  }

  editarUsuario(id: number): void {
    console.log('✏️ Editando usuario:', id);
    const usuario = this.usuarios.find(u => u.id === id);
    if (usuario) {
      this.usuarioSeleccionado = { ...usuario };
      this.mostrarModal = true;
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.usuarioSeleccionado = null;
  }

  eliminarUsuario(id: number): void {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      this.usuarioService.delete(id).subscribe({
        next: () => {
          this.cargarUsuarios();
        },
        error: (err) => {
          this.error = 'Error al eliminar el usuario';
          console.error(err);
        }
      });
    }
  }

  actualizarUsuario(id: number, usuario: Usuario): void {
    this.usuarioService.update(id, usuario).subscribe({
      next: (data) => {
        this.cargarUsuarios();
        this.usuarioSeleccionado = null;
      },
      error: (err) => {
        this.error = 'Error al actualizar el usuario';
        console.error(err);
      }
    });
  }

  cambiarEstado(id: number, nuevoEstado: "activo" | "suspendido" | "inactivo"): void {
    console.log(`🔄 Cambiando estado del usuario ${id} a: ${nuevoEstado}`);
    const confirmacion = nuevoEstado === 'suspendido' 
      ? confirm('¿Estás seguro de suspender este usuario?')
      : confirm('¿Estás seguro de activar este usuario?');
    
    if (!confirmacion) return;
    
    const usuario = this.usuarios.find(u => u.id === id);
    if (usuario) {
      usuario.estado = nuevoEstado;
      this.actualizarUsuario(id, usuario);
    }
  }
}
