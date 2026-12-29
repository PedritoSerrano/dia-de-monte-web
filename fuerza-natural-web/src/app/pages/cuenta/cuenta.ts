import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Usuario } from '../../models/usuario';
import { AuthService } from '../../services/auth.services';
import { Avisos } from '../../shared/avisos/avisos.service';
import { Ventana } from '../../shared/ventana/ventana';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-cuenta',
  imports: [FormsModule, Ventana],
  template: `
    <div class="pagina">
      <h1>Tu cuenta</h1>
      <p class="suave">{{ usuario?.email }}</p>
      @if (error) { <div class="aviso" role="alert">{{ error }}</div> }

      <form class="formulario" (ngSubmit)="guardar()">
        @if (organizador) {
          <label class="campo">Nombre comercial
            <input name="comercial" maxlength="120" [(ngModel)]="comercial">
            <span class="suave pequeno normal">Es el que ven los clientes. Si lo dejas en blanco, verán tu nombre.</span>
          </label>
        }
        <div class="dos">
          <label class="campo">Nombre<input name="nombre" required autocomplete="given-name" [(ngModel)]="nombre"></label>
          <label class="campo">Apellidos<input name="apellidos" autocomplete="family-name" [(ngModel)]="apellidos"></label>
        </div>
        <label class="campo">Teléfono
          <input name="telefono" type="tel" maxlength="20" autocomplete="tel" [(ngModel)]="telefono">
          <span class="suave pequeno normal">{{ organizador ? 'Lo verá el cliente cuando aceptes su reserva.' : 'Lo verá la finca en la que reserves.' }}</span>
        </label>
        @if (organizador) {
          <label class="campo">WhatsApp (opcional)
            <input name="whatsapp" type="tel" maxlength="30" autocomplete="off" [(ngModel)]="whatsapp">
            <span class="suave pequeno normal">Tus fincas tendrán un botón para escribirte. Este número lo puede ver cualquiera: déjalo en blanco si no quieres.</span>
          </label>
        }
        <button class="boton" type="submit" [disabled]="guardando">{{ guardando ? 'Guardando...' : 'Guardar cambios' }}</button>
      </form>

      <section>
        <button class="boton claro" type="button" (click)="salir()">Cerrar sesión</button>
        @if (!admin) { <button class="boton peligro" type="button" (click)="clave = ''; errorBorrar = null; borrando = true">Borrar mi cuenta</button> }
      </section>
    </div>

    @if (borrando) {
      <dialog appVentana aria-labelledby="titulo-borrar" (close)="borrando = false">
        <form (ngSubmit)="borrar()">
          <header><h2 id="titulo-borrar">¿Borrar tu cuenta?</h2></header>
          <div class="cuerpo formulario">
            <p class="suave">Se cancelarán tus próximas reservas y se borrarán tus datos y tus reseñas{{ organizador ? ', además de tus fincas y sus jornadas' : '' }}. No se puede deshacer.</p>
            @if (errorBorrar) { <div class="aviso" role="alert">{{ errorBorrar }}</div> }
            <label class="campo">Escribe tu contraseña para confirmarlo<input name="clave" type="password" autocomplete="current-password" required [(ngModel)]="clave"></label>
          </div>
          <footer>
            <button class="boton claro" type="button" (click)="borrando = false">Volver</button>
            <button class="boton peligro" type="submit" [disabled]="guardando || !clave">Borrar mi cuenta</button>
          </footer>
        </form>
      </dialog>
    }
  `,
  styles: `
    .pagina { max-width: 640px; }
    .pagina > .formulario { margin-top: 28px; }
    .formulario .boton { justify-self: start; }
    .normal { font-weight: 400; }
    section { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--linea); }
  `,
})
export class Cuenta {
  private auth = inject(AuthService);
  private avisos = inject(Avisos);
  private router = inject(Router);

  protected usuario = this.auth.getUser();
  protected organizador = this.auth.esOrganizador() && !this.auth.isAdmin();
  protected admin = this.auth.isAdmin();
  protected comercial = this.usuario?.nombre_comercial ?? '';
  protected nombre = this.usuario?.name ?? '';
  protected apellidos = this.usuario?.apellidos ?? '';
  protected telefono = this.usuario?.telefono ?? '';
  protected whatsapp = this.numero(this.usuario);
  protected clave = '';
  protected borrando = false;
  protected guardando = false;
  protected error: string | null = null;
  protected errorBorrar: string | null = null;

  protected guardar(): void {
    if (!this.nombre.trim()) {
      this.error = 'Escribe tu nombre.';
      return;
    }
    this.guardando = true;
    this.error = null;
    this.auth.guardarPerfil({
      nombre: this.nombre.trim(), apellidos: this.apellidos.trim(), telefono: this.telefono.trim(),
      ...(this.organizador && { nombre_comercial: this.comercial.trim(), whatsapp: this.whatsapp.trim() }),
    }).subscribe({
      next: (usuario) => {
        this.guardando = false;
        this.whatsapp = this.numero(usuario);
        this.avisos.decir('Datos guardados.');
      },
      error: (err) => {
        this.guardando = false;
        this.error = mensajeDeError(err, 'No se han podido guardar los cambios.');
      },
    });
  }

  private numero(usuario: Usuario | null): string {
    return usuario?.whatsapp ? `+${usuario.whatsapp}` : '';
  }

  protected borrar(): void {
    this.guardando = true;
    this.auth.borrarCuenta(this.clave).subscribe({
      next: () => {
        this.avisos.decir('Cuenta borrada.');
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.guardando = false;
        this.errorBorrar = mensajeDeError(err, 'No se ha podido borrar la cuenta.');
      },
    });
  }

  protected salir(): void {
    const fin = () => {
      this.auth.clearLocalSession();
      this.router.navigate(['/']);
    };
    this.auth.logout().subscribe({ next: fin, error: fin });
  }
}
