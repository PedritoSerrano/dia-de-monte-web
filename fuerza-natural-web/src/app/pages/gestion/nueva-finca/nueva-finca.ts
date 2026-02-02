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
    estado: 'activo'
  };
  loading = false;
  error: string | null = null;
  success = false;

  constructor(
    private fincaService: FincaService,
    private router: Router
  ) {}

  crearFinca(): void {
    this.loading = true;
    this.error = null;
    this.success = false;

    this.fincaService.create(this.finca).subscribe({
      next: (data) => {
        this.loading = false;
        this.success = true;
        this.resetForm();
        // Redirigir a la gestión de fincas después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/admin/gestion-fincas']);
        }, 2000);
      },
      error: (err) => {
        this.error = 'Error al crear la finca';
        this.loading = false;
        console.error(err);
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
      estado: 'activo'
    };
  }
}
