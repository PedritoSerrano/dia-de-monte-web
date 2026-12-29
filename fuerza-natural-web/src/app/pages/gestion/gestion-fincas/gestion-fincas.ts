import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Finca } from '../../../models/finca';
import { AuthService } from '../../../services/auth.services';
import { FincaService } from '../../../services/finca.services';
import { Avisos } from '../../../shared/avisos/avisos.service';
import { Compartir } from '../../../shared/cabecera/compartir';
import { SITIO } from '../../../shared/cabecera/sitio';
import { Foto } from '../../../shared/foto/foto';
import { MapaFincas } from '../../../shared/mapa/mapa-fincas';
import { MapaPunto } from '../../../shared/mapa/mapa-punto';
import { Ventana } from '../../../shared/ventana/ventana';
import { mensajeDeError } from '../../../utils/errores';
import { reducirFoto } from '../../../utils/reducir-foto';

@Component({
  selector: 'app-gestion-fincas',
  imports: [DecimalPipe, FormsModule, Foto, MapaFincas, MapaPunto, TitleCasePipe, Ventana],
  templateUrl: './gestion-fincas.html',
  styleUrl: './gestion-fincas.css',
})
export class GestionFincas implements OnInit {
  private fincaService = inject(FincaService);
  private avisos = inject(Avisos);
  private compartir = inject(Compartir);
  private sitio = inject(SITIO);

  private auth = inject(AuthService);

  /** La dirección que el organizador envía a sus clientes. El administrador no tiene fincas propias. */
  readonly paginaPublica = this.auth.isAdmin() ? null : `/organizador/${this.auth.getUser()?.id}`;
  insertando = false;
  especies = '';
  servicios = '';
  private fotos: File[] = [];

  readonly filtros = [
    { valor: '', texto: 'Todas' },
    { valor: 'activa', texto: 'Activas' },
    { valor: 'pausada', texto: 'Pausadas' },
    { valor: 'inactiva', texto: 'Inactivas' },
  ];

  fincas: Finca[] = [];
  fincasFiltradas: Finca[] = [];
  vista: 'lista' | 'mapa' = 'lista';
  elegida: Finca | null = null;
  enEdicion: Finca | null = null;
  loading = true;
  guardando = false;
  error: string | null = null;
  errorEdicion: string | null = null;
  filtroTexto = '';
  filtroEstado = '';

  ngOnInit(): void {
    this.cargarFincas();
  }

  get sinPunto(): number {
    return this.fincasFiltradas.filter((f) => f.latitud == null || f.longitud == null).length;
  }

  /** Se guarda el resultado, en vez de calcularlo en la plantilla, para que el mapa solo se repinte al cambiar. */
  filtrar(): void {
    const texto = this.filtroTexto.trim().toLowerCase();

    this.fincasFiltradas = this.fincas.filter((f) =>
      (!this.filtroEstado || f.estado === this.filtroEstado)
      && (!texto || `${f.nombre} ${f.ubicacion}`.toLowerCase().includes(texto)));
    this.elegida = this.fincasFiltradas.find((f) => f.id === this.elegida?.id) ?? null;
  }

  contar(estado: string): number {
    return estado ? this.fincas.filter((f) => f.estado === estado).length : this.fincas.length;
  }

  cargarFincas(): void {
    this.error = null;
    this.fincaService.getAll().subscribe({
      next: (fincas) => {
        this.fincas = fincas;
        this.filtrar();
        this.loading = false;
      },
      error: () => {
        this.error = 'No se han podido cargar las fincas.';
        this.loading = false;
      },
    });
  }

  abrirNueva(): void {
    this.abrirEdicion({
      id_propietario: 0, nombre: '', ubicacion: '', extension: 0, descripcion: '', precio_base: 0, capacidad: 10,
      estado: 'activa', senal_porcentaje: 0, dias_cancelacion: 15, admite_peticiones: true,
    });
  }

  abrirEdicion(finca: Finca): void {
    this.errorEdicion = null;
    this.fotos = [];
    this.especies = finca.especies?.join(', ') ?? '';
    this.servicios = finca.servicios?.join(', ') ?? '';
    this.enEdicion = { ...finca };
  }

  elegirFotos(suceso: Event): void {
    this.fotos = Array.from((suceso.target as HTMLInputElement).files ?? []);
  }

  enviarPagina(): void {
    this.compartir.enlace(this.paginaPublica!, this.auth.getUser()?.nombre_comercial || 'Mis jornadas');
  }

  get direccion(): string {
    return `${this.sitio}/insertar/${this.auth.getUser()?.id}`;
  }

  get codigo(): string {
    return `<iframe src="${this.direccion}" title="Calendario de jornadas" loading="lazy" style="width:100%;height:720px;border:0"></iframe>`;
  }

  copiarCodigo(): void {
    this.insertando = false;
    this.compartir.copiar(this.codigo, 'Código copiado. Pégalo en tu web.');
  }

  async guardarEdicion(): Promise<void> {
    const finca = this.enEdicion;
    if (!finca) return;
    if (!finca.nombre.trim() || !finca.ubicacion.trim()) {
      this.errorEdicion = 'Escribe el nombre y la ubicación.';
      return;
    }

    const datos: Partial<Finca> = {
      nombre: finca.nombre,
      ubicacion: finca.ubicacion,
      latitud: finca.latitud,
      longitud: finca.longitud,
      extension: Number(finca.extension) || 0,
      descripcion: finca.descripcion,
      precio_base: Number(finca.precio_base) || 0,
      estado: finca.estado,
      senal_porcentaje: Number(finca.senal_porcentaje) || 0,
      dias_cancelacion: Number(finca.dias_cancelacion) || 0,
      instrucciones_pago: finca.instrucciones_pago || null,
      admite_peticiones: !!finca.admite_peticiones,
      ...(this.paginaPublica && {
        capacidad: finca.capacidad || null, especies: this.lista(this.especies), servicios: this.lista(this.servicios), normas: finca.normas ?? '',
      }),
    };

    this.guardando = true;
    this.errorEdicion = null;
    try {
      if (finca.id) await firstValueFrom(this.fincaService.update(finca.id, datos));
      // Si después fallan las fotos, volver a guardar edita esta misma finca y no crea otra.
      else finca.id = (await firstValueFrom(this.fincaService.create(datos))).finca.id;
      if (this.fotos.length) await firstValueFrom(this.fincaService.subirFotos(finca.id!, await Promise.all(this.fotos.map(reducirFoto))));
      this.enEdicion = null;
      this.avisos.decir('Finca guardada.');
    } catch (err) {
      this.errorEdicion = mensajeDeError(err, 'No se han podido guardar los cambios.');
    } finally {
      this.guardando = false;
      this.cargarFincas();
    }
  }

  private lista(texto: string): string[] {
    return texto.split(',').map((t) => t.trim()).filter(Boolean);
  }

  async eliminarFinca(finca: Finca): Promise<void> {
    const seguro = await this.avisos.confirmar(
      `¿Eliminar ${finca.nombre}?`,
      'También se borrarán sus jornadas y su historial de reservas. No se puede deshacer.',
      'Eliminar',
    );
    if (!seguro) return;

    this.fincaService.delete(finca.id!).subscribe({
      next: () => {
        this.fincas = this.fincas.filter((f) => f.id !== finca.id);
        this.filtrar();
        this.avisos.decir('Finca eliminada.');
      },
      error: (err) => this.avisos.decir(mensajeDeError(err, 'No se ha podido eliminar la finca.')),
    });
  }
}
