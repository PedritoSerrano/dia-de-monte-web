import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FincaPublica, Jornada } from '../../models/catalogo';
import { Finca } from '../../models/finca';
import { CatalogoService } from '../../services/catalogo.service';
import { Foto } from '../../shared/foto/foto';
import { ListaJornadas } from '../../shared/jornada/lista-jornadas';
import { MapaFincas } from '../../shared/mapa/mapa-fincas';
import { claveDia } from '../../utils/fechas';
import { sinTildes } from '../../utils/texto';

@Component({
  selector: 'app-buscar',
  imports: [FormsModule, Foto, ListaJornadas, MapaFincas, RouterLink],
  templateUrl: './buscar.html',
  styleUrl: './buscar.css',
})
export class Buscar implements OnInit {
  private catalogo = inject(CatalogoService);

  readonly hoy = claveDia(new Date());
  texto = '';
  tipo = '';
  especie = '';
  especies: string[] = [];
  desde = '';
  personas: number | null = null;
  loading = true;
  error = false;
  visibles: Jornada[] = [];
  fincasVisibles: FincaPublica[] = [];
  elegida: Finca | null = null;

  private jornadas: Jornada[] = [];
  private fincas: FincaPublica[] = [];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading = true;
    this.error = false;
    forkJoin({ jornadas: this.catalogo.jornadas(), fincas: this.catalogo.fincas() }).subscribe({
      next: ({ jornadas, fincas }) => {
        // Las completas, al final: quien busca quiere saber primero adónde puede ir.
        this.jornadas = [...jornadas.filter((j) => j.plazas_libres > 0), ...jornadas.filter((j) => !j.plazas_libres)];
        this.fincas = fincas;
        this.especies = [...new Set(jornadas.flatMap((j) => j.especies))].sort((a, b) => a.localeCompare(b));
        this.filtrar();
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  get filtrando(): boolean {
    return !!(this.texto.trim() || this.tipo || this.especie || this.desde || this.personas);
  }

  get titulo(): string {
    const n = this.visibles.filter((j) => j.plazas_libres > 0).length;
    if (n === 0 && this.visibles.length) return 'Todas las jornadas están completas';
    if (n === 0) return this.filtrando ? 'Ninguna jornada coincide' : 'Ahora mismo no hay jornadas abiertas';
    return n === 1 ? 'Una jornada con plazas' : `${n} jornadas con plazas`;
  }

  filtrar(): void {
    const texto = sinTildes(this.texto.trim());
    const coincide = (f?: { nombre: string; ubicacion: string }) => !texto || sinTildes(`${f?.nombre} ${f?.ubicacion}`).includes(texto);

    this.visibles = this.jornadas.filter((j) =>
      coincide(j.finca) && (!this.tipo || j.tipo === this.tipo)
      && (!this.especie || j.especies.includes(this.especie)) && (!this.desde || j.fecha >= this.desde)
      && (!this.personas || j.plazas_libres >= this.personas));
    this.fincasVisibles = this.fincas.filter((f) => coincide(f)
      && (!this.especie || f.especies?.includes(this.especie) || this.visibles.some((j) => j.finca?.id === f.id)));
    this.elegida = this.fincasVisibles.find((f) => f.id === this.elegida?.id) ?? null;
  }

  limpiar(): void {
    this.texto = this.tipo = this.especie = this.desde = '';
    this.personas = null;
    this.filtrar();
  }

  elegir(finca: Finca): void {
    this.elegida = finca;
  }
}
