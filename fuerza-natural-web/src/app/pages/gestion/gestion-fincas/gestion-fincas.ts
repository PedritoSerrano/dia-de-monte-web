import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FincaService } from '../../../services/finca.services';
import { ValoracionService } from '../../../services/valoracion.services';
import { Finca } from '../../../models/finca';
import { Valoracion } from '../../../models/valoracion';

@Component({
  selector: 'app-gestion-fincas',
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-fincas.html',
  styleUrl: './gestion-fincas.css',
})
export class GestionFincas implements OnInit {
  fincas: Finca[] = [];
  valoraciones: Valoracion[] = [];
  
  loading = false;
  error: string | null = null;
  filtroTexto = '';
  filtroEstado = '';

  // Variables para el Modal de Edición
  mostrarModal = false;
  fincaEnEdicion: Finca = this.fincaVacia();
  guardando = false;

  constructor(
    private fincaService: FincaService,
    private valoracionService: ValoracionService
  ) {}

  ngOnInit(): void {
    this.cargarFincas();
    this.cargarValoraciones();
  }

  get fincasFiltradas(): Finca[] {
    return this.fincas.filter(f => {
      const matchTexto = !this.filtroTexto || 
        f.nombre.toLowerCase().includes(this.filtroTexto.toLowerCase()) ||
        f.ubicacion.toLowerCase().includes(this.filtroTexto.toLowerCase());
      
      const matchEstado = !this.filtroEstado || f.estado === this.filtroEstado;
      
      return matchTexto && matchEstado;
    });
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
      error: (err) => console.error('Error al cargar valoraciones:', err)
    });
  }

  verDetalle(id: number): void {
    console.log('Viendo detalle de la finca:', id);
    alert('Próximamente: Vista detallada de la finca');
  }

  // --- MÉTODOS DEL MODAL DE EDICIÓN ---
  abrirEdicion(finca: Finca): void {
    this.fincaEnEdicion = { ...finca };
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.fincaEnEdicion = this.fincaVacia();
  }

  guardarEdicion(): void {
    if (!this.fincaEnEdicion.id) return;

    this.guardando = true;

    // Solo enviamos los campos que el backend acepta
    const payload: any = {
      nombre:      this.fincaEnEdicion.nombre,
      ubicacion:   this.fincaEnEdicion.ubicacion,
      extension:   this.fincaEnEdicion.extension,
      descripcion: this.fincaEnEdicion.descripcion,
      precio_base: Number(this.fincaEnEdicion.precio_base) || 0,
      estado:      this.fincaEnEdicion.estado,
    };

    this.fincaService.update(this.fincaEnEdicion.id, payload).subscribe({
      next: () => {
        this.cargarFincas();
        this.cerrarModal();
        this.guardando = false;
      },
      error: (err) => {
        this.error = 'Error al actualizar la finca';
        this.guardando = false;
        console.error(err);
      }
    });
  }

  // --- MÉTODOS DE ELIMINACIÓN ---
  eliminarFinca(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta finca? Esta acción no se puede deshacer.')) {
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

  // --- HELPERS PARA LAS TARJETAS ---
  obtenerValoracionPromedio(fincaId: number): number {
    const valoracionesFinca = this.valoraciones.filter((v: any) => v.id_finca === fincaId);
    if (valoracionesFinca.length === 0) return 0;
    const suma = valoracionesFinca.reduce((acc: any, curr: any) => acc + curr.puntuacion, 0);
    return suma / valoracionesFinca.length;
  }

  obtenerCantidadValoraciones(fincaId: number): number {
    return this.valoraciones.filter((v: any) => v.id_finca === fincaId).length;
  }

  private fincaVacia(): Finca {
    return { id_propietario: 0, nombre: '', ubicacion: '', extension: 0, descripcion: '', estado: 'activo', imagen: '', precio_base: 0 };
  }
}