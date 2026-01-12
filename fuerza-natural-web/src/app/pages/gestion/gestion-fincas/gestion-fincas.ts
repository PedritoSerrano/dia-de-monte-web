import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FincaService } from '../../../services/finca.services';
import { ValoracionService } from '../../../services/valoracion.services';
import { Finca } from '../../../models/finca';
import { Valoracion } from '../../../models/valoracion';

@Component({
  selector: 'app-gestion-fincas',
  imports: [CommonModule],
  templateUrl: './gestion-fincas.html',
  styleUrl: './gestion-fincas.css',
})
export class GestionFincas implements OnInit {
  fincas: Finca[] = [];
  valoraciones: Valoracion[] = [];
  fincaSeleccionada: Finca | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private fincaService: FincaService,
    private valoracionService: ValoracionService
  ) {}

  ngOnInit(): void {
    this.cargarFincas();
    this.cargarValoraciones();
  }

  cargarFincas(): void {
    this.loading = true;
    this.error = null;
    this.fincaService.getAll().subscribe({
      next: (data) => {
        this.fincas = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar las fincas';
        this.loading = false;
        console.error(err);
      }
    });
  }

  cargarValoraciones(): void {
    this.valoracionService.getAll().subscribe({
      next: (data) => {
        this.valoraciones = data;
      },
      error: (err) => {
        console.error('Error al cargar valoraciones', err);
      }
    });
  }

  verDetalle(id: number): void {
    this.fincaService.getById(id).subscribe({
      next: (data) => {
        this.fincaSeleccionada = data;
      },
      error: (err) => {
        this.error = 'Error al cargar la finca';
        console.error(err);
      }
    });
  }

  eliminarFinca(id: number): void {
    if (confirm('¿Estás seguro de eliminar esta finca?')) {
      this.fincaService.delete(id).subscribe({
        next: () => {
          this.cargarFincas();
        },
        error: (err) => {
          this.error = 'Error al eliminar la finca';
          console.error(err);
        }
      });
    }
  }

  actualizarFinca(id: number, finca: Finca): void {
    this.fincaService.update(id, finca).subscribe({
      next: (data) => {
        this.cargarFincas();
        this.fincaSeleccionada = null;
      },
      error: (err) => {
        this.error = 'Error al actualizar la finca';
        console.error(err);
      }
    });
  }

  obtenerValoracionPromedio(fincaId: number): number {
    const valoracionesFinca = this.valoraciones.filter(v => v.id === fincaId);
    if (valoracionesFinca.length === 0) return 0;
    
    const suma = valoracionesFinca.reduce((acc, v) => acc + v.puntuación, 0);
    return suma / valoracionesFinca.length;
  }

  obtenerCantidadValoraciones(fincaId: number): number {
    return this.valoraciones.filter(v => v.id === fincaId).length;
  }

  verValoracionesFinca(fincaId: number): Valoracion[] {
    return this.valoraciones.filter(v => v.id === fincaId);
  }
}
