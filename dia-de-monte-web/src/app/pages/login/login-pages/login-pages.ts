import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { AuthService } from '../../../services/auth.services';
import { mensajeDeError } from '../../../utils/errores';

type Modo = 'entrar' | 'registro' | 'recuperar' | 'nueva';

/** Entrar, crear cuenta, pedir el enlace y poner otra contraseña. La ruta dice cuál. */
@Component({
  selector: 'app-login-pages',
  imports: [FormsModule, RouterLink],
  templateUrl: './login-pages.html',
  styleUrl: './login-pages.css',
})
export class LoginPages {
  private auth = inject(AuthService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute).snapshot;

  readonly titulos: Record<Modo, string> = { entrar: 'Entra en tu cuenta', registro: 'Crea tu cuenta', recuperar: 'Recupera tu cuenta', nueva: 'Elige otra contraseña' };
  readonly botones: Record<Modo, string> = { entrar: 'Entrar', registro: 'Crear cuenta', recuperar: 'Enviar enlace', nueva: 'Guardar contraseña' };
  readonly modo: Modo = this.ruta.data['modo'];

  papel: 'cazador' | 'propietario' = this.ruta.queryParamMap.has('organizador') ? 'propietario' : 'cazador';
  comercial = '';
  nombre = '';
  apellidos = '';
  telefono = '';
  email = this.ruta.queryParamMap.get('email') ?? '';
  clave = '';
  acepta = false;
  trampa = '';
  verClave = false;
  loading = false;
  error: string | null = null;
  hecho: string | null = null;

  get entradilla(): string {
    const reservando = this.ruta.queryParamMap.get('volver')?.startsWith('/finca/');
    return {
      entrar: reservando ? 'Tu reserva está a medio hacer: entra y la terminas.' : 'Para ver tus reservas o gestionar tus fincas.',
      registro: reservando ? 'Tu reserva está a medio hacer: crea la cuenta y la terminas.' : 'Para reservar jornadas o publicar las tuyas.',
      recuperar: 'Te enviaremos un enlace para elegir otra contraseña.',
      nueva: `Para la cuenta ${this.email}.`,
    }[this.modo];
  }

  async enviar(): Promise<void> {
    this.error = this.revisar();
    if (this.error) return;

    this.loading = true;
    try {
      const respuesta: any = await firstValueFrom(this.peticion());
      if (this.modo === 'entrar' || this.modo === 'registro') {
        await this.router.navigateByUrl(this.auth.destino(this.ruta.queryParamMap.get('volver')));
      } else {
        this.hecho = respuesta.status;
      }
    } catch (err) {
      this.error = mensajeDeError(err, 'No se ha podido completar. Inténtalo más tarde.');
    } finally {
      this.loading = false;
    }
  }

  private peticion(): Observable<unknown> {
    const claves = { password: this.clave, password_confirmation: this.clave };
    switch (this.modo) {
      case 'entrar': return this.auth.login(this.email.trim(), this.clave);
      case 'recuperar': return this.auth.pedirEnlace(this.email.trim());
      case 'nueva': return this.auth.cambiarClave({ token: this.ruta.paramMap.get('token')!, email: this.email, ...claves });
      case 'registro': return this.auth.registrar({
        name: this.nombre.trim(), apellidos: this.apellidos.trim(), telefono: this.telefono.trim(), email: this.email.trim().toLowerCase(),
        role: this.papel, nombre_comercial: this.papel === 'propietario' ? this.comercial.trim() : '', acepta_condiciones: this.acepta, no_rellenar: this.trampa, ...claves,
      });
    }
  }

  private revisar(): string | null {
    if (this.modo !== 'nueva' && !/^\S+@\S+\.\S+$/.test(this.email.trim())) return 'Escribe un email válido.';
    if (this.modo === 'registro' && !(this.nombre.trim() && this.apellidos.trim() && this.telefono.trim())) return 'Rellena tu nombre, apellidos y teléfono.';
    if (this.modo === 'entrar' && !this.clave) return 'Escribe tu contraseña.';
    if ((this.modo === 'registro' || this.modo === 'nueva') && this.clave.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (this.modo === 'registro' && !this.acepta) return 'Para crear la cuenta tienes que aceptar las condiciones.';
    return null;
  }
}
