import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../services/usuario.services';
import { Usuario } from '../../../models/usuario';

@Component({
  selector: 'app-users-page',
  imports: [CommonModule],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  usuarios: Usuario[] = [];
  usuarioSeleccionado: Usuario | null = null;
  loading = false;
  error: string | null = null;

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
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

  cambiarEstado(id: number, estado: string): void {
    const usuario = this.usuarios.find(u => u.id === id);
    if (usuario) {
      usuario.estado = estado;
      this.actualizarUsuario(id, usuario);
    }
  }
}
