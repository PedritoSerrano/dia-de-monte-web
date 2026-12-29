import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

/**
 * Describe lo que la aplicación hace de verdad con los datos y con el dinero.
 * Antes de abrirla al público hay que añadir los datos del titular y que la revise un profesional.
 */
@Component({
  selector: 'app-legal',
  template: `
    <article class="pagina">
      <p class="demo">Esta web es una demostración: las fincas y las personas son inventadas y no se puede contratar nada.</p>
      @if (privacidad) {
        <h1>Privacidad</h1>
        <h2>Qué guardamos</h2>
        <ul>
          <li>De tu cuenta: nombre, apellidos, email, teléfono y contraseña, que se guarda de forma que nadie puede leerla.</li>
          <li>De cada reserva: la finca, el día, cuántas personas sois, el mensaje que escribas y los pagos que apunte la finca.</li>
          <li>De cada asistente, si los rellenas: nombre, documento, licencia y seguro. Se guardan cifrados.</li>
        </ul>
        <h2>Para qué</h2>
        <p>Para tramitar la reserva, que la finca pueda preparar la jornada y avisarte por correo de lo que ocurra con ella. No enviamos publicidad ni vendemos datos.</p>
        <h2>Quién los ve</h2>
        <p>La finca en la que reservas ve tu nombre, email, teléfono y los datos de los asistentes. Las demás fincas, no. Al confirmar tu reserva, tú ves el teléfono de la finca. Si organizas jornadas y añades un WhatsApp, ese número lo ve cualquiera.</p>
        <h2>Cuánto tiempo</h2>
        <p>Los datos de los asistentes se borran un año después de la jornada. Los de tu cuenta, cuando la borras: las reservas pasadas quedan en las cuentas de la finca, sin tu nombre.</p>
        <h2>Tus derechos</h2>
        <p>Puedes ver y corregir tus datos en «Cuenta», y borrarla desde esa misma página. También puedes pedir una copia, oponerte a su uso o reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
        <h2>Cookies</h2>
        <p>No usamos cookies de publicidad ni de medición. Tu navegador guarda tu sesión para no pedirte la contraseña cada vez. Los mapas se descargan del Instituto Geográfico Nacional, que recibe la dirección IP de tu conexión.</p>
      } @else {
        <h1>Condiciones de uso</h1>
        <h2>Qué hace Día de Monte</h2>
        <p>Pone en contacto a quien organiza jornadas en fincas con quien quiere ir. La jornada la organiza y la presta la finca, que responde de ella y de sus permisos.</p>
        <h2>Reservas</h2>
        <p>Al reservar envías una petición. Solo es firme cuando la finca la confirma, y te avisamos por correo.</p>
        <h2>Pagos</h2>
        <p>Pagas directamente a la finca, como ella te indique. Día de Monte no cobra, no guarda dinero ni pide datos de tarjeta. La factura la emite la finca.</p>
        <h2>Cancelaciones</h2>
        <p>Cada finca decide su plazo y lo ves antes de reservar. Si cancelas dentro de él, la finca te devuelve la señal; después, puede quedársela. Si cancela la finca, tiene que devolverte lo que hayas pagado.</p>
        <h2>Si vas a cazar</h2>
        <p>Necesitas licencia en vigor, seguro obligatorio y, si llevas arma, su permiso y su guía. La finca puede negarte la participación si te falta algo.</p>
        <h2>Si organizas jornadas</h2>
        <p>Declaras que tienes derecho a ofrecerlas y las autorizaciones que exija tu comunidad autónoma. Los datos de tus clientes solo los puedes usar para organizar la jornada y cumplir con la ley.</p>
      }
    </article>
  `,
  styles: `
    .pagina { max-width: 760px; }
    .demo { margin-bottom: 28px; padding: 14px 18px; border-radius: 10px; background: var(--ambar-suave); }
    h2 { margin: 28px 0 8px; }
    ul { margin: 0; padding-left: 20px; }
    li { padding: 3px 0; }
  `,
})
export class Legal {
  protected readonly privacidad = inject(ActivatedRoute).snapshot.data['privacidad'];
}
