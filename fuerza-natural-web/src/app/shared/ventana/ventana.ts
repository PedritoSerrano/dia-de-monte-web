import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

/** Abre un <dialog> como ventana modal al aparecer: el navegador gestiona el foco y la tecla Escape. */
@Directive({ selector: 'dialog[appVentana]' })
export class Ventana implements AfterViewInit {
  private elemento = inject<ElementRef<HTMLDialogElement>>(ElementRef);

  ngAfterViewInit(): void {
    this.elemento.nativeElement.showModal();
  }
}
