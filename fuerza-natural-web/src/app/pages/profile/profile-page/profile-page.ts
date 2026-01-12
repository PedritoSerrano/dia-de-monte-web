import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../../services/usuario.services';
import { AuthService } from '../../../services/auth.services';
import { Usuario } from '../../../models/usuario';

@Component({
  selector: 'app-profile-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage implements OnInit {
  usuario: Usuario | null = null;
  modoEdicion = false;
  loading = false;
  error: string | null = null;
  success = false;
  
  // Formulario de edición
  formulario: Partial<Usuario> = {};

  constructor(
    private usuarioService: UsuarioService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.loading = true;
    this.error = null;
    
    // Aquí deberías obtener el ID del usuario actual desde el token o el servicio de autenticación
    // Por ahora, cargaremos todos los usuarios y tomaremos el primero como ejemplo
    this.usuarioService.getAll().subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.usuario = data[0]; // En producción, usar el ID del usuario autenticado
          this.formulario = { ...this.usuario };
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar el perfil';
        this.loading = false;
        console.error(err);
      }
    });
  }

  habilitarEdicion(): void {
    this.modoEdicion = true;
    this.formulario = { ...this.usuario };
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
    this.formulario = { ...this.usuario };
    this.error = null;
  }

  guardarCambios(): void {
    if (!this.usuario?.id) return;

    this.loading = true;
    this.error = null;
    this.success = false;

    const usuarioActualizado: Usuario = {
      ...this.usuario,
      ...this.formulario
    };

    this.usuarioService.update(this.usuario.id, usuarioActualizado).subscribe({
      next: (data) => {
        this.usuario = data;
        this.modoEdicion = false;
        this.success = true;
        this.loading = false;
        
        setTimeout(() => {
          this.success = false;
        }, 3000);
      },
      error: (err) => {
        this.error = 'Error al actualizar el perfil';
        this.loading = false;
        console.error(err);
      }
    });
  }

  cambiarContraseña(nuevaContraseña: string): void {
    if (!this.usuario?.id) return;

    const usuarioActualizado = {
      ...this.usuario,
      contraseña: nuevaContraseña
    };

    this.usuarioService.update(this.usuario.id, usuarioActualizado).subscribe({
      next: () => {
        this.success = true;
        setTimeout(() => {
          this.success = false;
        }, 3000);
      },
      error: (err) => {
        this.error = 'Error al cambiar la contraseña';
        console.error(err);
      }
    });
  }
}
