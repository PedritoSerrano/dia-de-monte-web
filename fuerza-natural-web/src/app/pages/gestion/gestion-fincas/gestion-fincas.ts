import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FincaService } from '../../../services/finca.services';
import { Finca } from '../../../models/finca';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-gestion-fincas',
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-fincas.html',
  styleUrl: './gestion-fincas.css',
})
export class GestionFincas implements OnInit {
  fincas: Finca[] = [];

  loading = false;
  error: string | null = null;
  filtroTexto = '';
  filtroEstado = '';

  // Variables para el Modal de Edición
  mostrarModal = false;
  fincaEnEdicion: Finca = this.fincaVacia();
  guardando = false;

  constructor(private fincaService: FincaService) {}

  ngOnInit(): void {
    this.cargarFincas();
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
        this.fincas = data.map((f: any) => ({
          ...f,
          estado: f.estado === 'activa' ? 'activo' : f.estado === 'inactiva' ? 'inactivo' : f.estado,
          imagen: this.resolverImagen(f),
        }));
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar las fincas';
        this.loading = false;
        console.error(err);
      }
    });
  }

  verDetalle(id: number): void {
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
  /** Obtiene la primera imagen y construye la URL absoluta si es ruta relativa (subida desde Flutter) */
  private resolverImagen(f: any): string {
    const raw: string =
      (Array.isArray(f.imagenes) && f.imagenes.length > 0 ? f.imagenes[0] : '') ||
      f.imagen || '';

    if (!raw) return '';
    if (raw.startsWith('http')) return raw;

    // Las fotos del móvil llegan como "/storage/fincas/foto.jpg"
    // Solo añadimos el origen del servidor, sin duplicar "/storage"
    const serverBase = environment.apiUrl.replace('/api', '');
    return serverBase + (raw.startsWith('/') ? raw : '/' + raw);
  }

  // El API ya devuelve valoracion_avg y valoracion_count directamente en la finca
  obtenerValoracionPromedio(finca: Finca): number {
    return Number(finca.valoracion_avg) || 0;
  }

  obtenerCantidadValoraciones(finca: Finca): number {
    return Number(finca.valoracion_count) || 0;
  }

  private fincaVacia(): Finca {
    return { id_propietario: 0, nombre: '', ubicacion: '', extension: 0, descripcion: '', estado: 'activo', imagen: '', precio_base: 0 };
  }
}