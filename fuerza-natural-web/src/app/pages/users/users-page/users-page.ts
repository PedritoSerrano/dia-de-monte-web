import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../../services/usuario.services';
import { Usuario } from '../../../models/usuario';

@Component({
  selector: 'app-users-page',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  usuarios: Usuario[] = [];
  usuarioSeleccionado: Usuario | null = null;
  loading = false;
  error: string | null = null;
  filtroTexto = '';
  filtroTipo = '';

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
    return this.usuarios.filter(u => u.tipo === 'propietario').length;
  }

  get cazadores(): number {
    return this.usuarios.filter(u => u.tipo === 'cazador').length;
  }

  get usuariosFiltrados(): Usuario[] {
    return this.usuarios.filter(u => {
      const matchTexto = !this.filtroTexto || 
        u.nombre.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        u.apellidos.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        u.email.toLowerCase().includes(this.filtroTexto.toLowerCase());
      
      const matchTipo = !this.filtroTipo || u.tipo === this.filtroTipo;
      
      return matchTexto && matchTipo;
    });
  }

  getInitials(nombre: string, apellidos: string): string {
    return (nombre[0] + (apellidos ? apellidos[0] : '')).toUpperCase();
  }

  getCalificacionPromedio(usuario: Usuario): number {
    // Por ahora retornamos un valor simulado
    // Aquí podrías llamar a un servicio de valoraciones
    return Math.random() * 1.5 + 3.5;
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
        console.error(err);
      }
    });
  }

  verDetalle(id: number): void {
    this.usuarioService.getById(id).subscribe({
      next: (data) => {
        this.usuarioSeleccionado = data;
      },
      error: (err) => {
        this.error = 'Error al cargar el usuario';
        console.error(err);
      }
    });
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

  cambiarEstado(id: number, estado: "activo" | "suspendido" | "inactivo"): void {
    const usuario = this.usuarios.find(u => u.id === id);
    if (usuario) {
      usuario.estado = estado;
      this.actualizarUsuario(id, usuario);
    }
  }
}
