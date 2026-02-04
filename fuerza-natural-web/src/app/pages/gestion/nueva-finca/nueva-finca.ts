import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FincaService } from '../../../services/finca.services';
import { Finca } from '../../../models/finca';

@Component({
  selector: 'app-nueva-finca',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './nueva-finca.html',
  styleUrl: './nueva-finca.css',
})
export class NuevaFinca {
  finca: Finca = {
    id_propietario: 0,
    nombre: '',
    ubicacion: '',
    extension: 0,
    descripcion: '',
    estado: 'activo',
    imagen: ''
  };
  loading = false;
  error: string | null = null;
  success = false;

  constructor(
    private fincaService: FincaService,
    private router: Router
  ) {}

  crearFinca(): void {
    console.log('🔵 Método crearFinca() llamado');
    console.log('📋 Datos del formulario:', this.finca);
    
    // Evitar múltiples llamadas
    if (this.loading) {
      console.log('⚠️ Ya hay una petición en curso');
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = false;

    // Limpiar imagen si está vacía
    if (!this.finca.imagen || this.finca.imagen.trim() === '') {
      delete this.finca.imagen;
    }

    console.log('📤 Enviando petición al servidor...');
    console.log('🔗 URL:', `${this.fincaService['apiUrl']}`);
    
    this.fincaService.create(this.finca).subscribe({
      next: (data) => {
        this.loading = false;
        this.success = true;
        console.log('✅ Finca creada exitosamente:', data);
        
        // Redirigir a la gestión de fincas después de 2 segundos
        setTimeout(() => {
          console.log('🔄 Redirigiendo a /gestion-fincas');
          this.router.navigate(['/gestion-fincas']);
        }, 2000);
      },
      error: (err) => {
        console.error('❌ Error al crear finca:', err);
        console.error('📄 Detalles del error:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          error: err.error
        });
        this.error = err.error?.message || 'Error al crear la finca. Por favor, intenta de nuevo.';
        this.loading = false;
      }
    });
  }

  resetForm(): void {
    this.finca = {
      id_propietario: 0,
      nombre: '',
      ubicacion: '',
      extension: 0,
      descripcion: '',
      estado: 'activo',
      imagen: ''
    };
    this.error = null;
    this.success = false;
  }
}