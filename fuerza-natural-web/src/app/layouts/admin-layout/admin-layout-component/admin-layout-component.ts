import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { PanelAvisos } from '../../../shared/avisos/avisos';
import { Barra } from '../barra/barra';

@Component({
  selector: 'app-admin-layout-component',
  imports: [Barra, PanelAvisos, RouterLink, RouterOutlet],
  templateUrl: './admin-layout-component.html',
  styleUrl: './admin-layout-component.css',
})
export class AdminLayoutComponent {}
