import { Injectable, signal } from '@angular/core';

export interface Pregunta {
  titulo: string;
  texto: string;
  accion: string;
  responder: (si: boolean) => void;
}

/** Mensajes breves y preguntas de confirmación. Los pinta <app-avisos>, una sola vez, en el panel. */
@Injectable({ providedIn: 'root' })
export class Avisos {
  readonly mensaje = signal<string | null>(null);
  readonly pregunta = signal<Pregunta | null>(null);
  private reloj?: ReturnType<typeof setTimeout>;

  decir(texto: string): void {
    clearTimeout(this.reloj);
    this.mensaje.set(texto);
    this.reloj = setTimeout(() => this.mensaje.set(null), 4500);
  }

  confirmar(titulo: string, texto: string, accion: string): Promise<boolean> {
    return new Promise((resolver) =>
      this.pregunta.set({
        titulo, texto, accion,
        responder: (si) => {
          this.pregunta.set(null);
          resolver(si);
        },
      }));
  }
}
