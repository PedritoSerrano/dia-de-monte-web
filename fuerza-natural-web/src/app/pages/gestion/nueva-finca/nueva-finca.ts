import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FincaService } from '../../../services/finca.services';
import { UsuarioService } from '../../../services/usuario.services';
import { Finca } from '../../../models/finca';
import { Usuario } from '../../../models/usuario';

@Component({
  selector: 'app-nueva-finca',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './nueva-finca.html',
  styleUrl: './nueva-finca.css',
})
export class NuevaFinca implements OnInit {
  finca: Finca = {
    id_propietario: 0,
    nombre: '',
    ubicacion: '',
    extension: 0,
    descripcion: '',
    estado: 'activo',
    imagen: ''
  };
  loading = false;
  error: string | null = null;
  success = false;
  
  // Para búsqueda de propietarios
  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];
  busquedaPropietario = '';
  mostrarListaPropietarios = false;
  propietarioSeleccionado: Usuario | null = null;

  constructor(
    private fincaService: FincaService,
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.usuarioService.getAll().subscribe({
      next: (data) => {
        // Filtrar solo propietarios
        this.usuarios = data.filter(u => 
          (u.tipo === 'propietario' || u.role === 'propietario')
        );
        console.log('👥 Propietarios cargados:', this.usuarios.length);
      },
      error: (err) => {
        console.error('❌ Error al cargar usuarios:', err);
        // No mostramos error al usuario, pueden ingresar ID manualmente
      }
    });
  }

  buscarPropietario(event: any): void {
    const busqueda = event.target.value.toLowerCase();
    this.busquedaPropietario = busqueda;
    
    if (busqueda.length < 2) {
      this.usuariosFiltrados = [];
      this.mostrarListaPropietarios = false;
      return;
    }

    this.usuariosFiltrados = this.usuarios.filter(u => {
      const nombre = (u.nombre || u.name || '').toLowerCase();
      const apellidos = (u.apellidos || '').toLowerCase();
      const email = u.email.toLowerCase();
      
      return nombre.includes(busqueda) || 
             apellidos.includes(busqueda) || 
             email.includes(busqueda);
    }).slice(0, 5); // Máximo 5 resultados
    
    this.mostrarListaPropietarios = this.usuariosFiltrados.length > 0;
  }

  seleccionarPropietario(usuario: Usuario): void {
    this.propietarioSeleccionado = usuario;
    this.finca.id_propietario = usuario.id || 0;
    this.busquedaPropietario = `${usuario.nombre || usuario.name} - ${usuario.email}`;
    this.mostrarListaPropietarios = false;
    console.log('✅ Propietario seleccionado:', usuario);
  }

  getNombreCompleto(usuario: Usuario): string {
    const nombre = usuario.nombre || usuario.name || 'Sin nombre';
    const apellidos = usuario.apellidos || '';
    return `${nombre} ${apellidos}`.trim();
  }

  crearFinca(): void {
    console.log('🔵 Método crearFinca() llamado');
    console.log('📋 Datos del formulario:', this.finca);
    
    // Validar que se haya seleccionado un propietario
    if (!this.finca.id_propietario || this.finca.id_propietario === 0) {
      this.error = 'Debes seleccionar un propietario válido';
      return;
    }
    
    // Evitar múltiples llamadas
    if (this.loading) {
      console.log('⚠️ Ya hay una petición en curso');
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = false;

    // Preparar los datos asegurando tipos correctos
    const fincaData: Finca = {
      id_propietario: Number(this.finca.id_propietario),
      nombre: this.finca.nombre.trim(),
      ubicacion: this.finca.ubicacion.trim(),
      extension: Number(this.finca.extension),
      descripcion: this.finca.descripcion.trim(),
      estado: this.finca.estado
    };

    // Solo incluir imagen si tiene valor
    if (this.finca.imagen && this.finca.imagen.trim() !== '') {
      fincaData.imagen = this.finca.imagen.trim();
    }

    console.log('📤 Enviando petición al servidor...');
    console.log('🔗 Datos a enviar:', fincaData);
    console.log('🔍 Tipos de datos:', {
      id_propietario: typeof fincaData.id_propietario,
      extension: typeof fincaData.extension,
      nombre: typeof fincaData.nombre
    });
    
    this.fincaService.create(fincaData).subscribe({
      next: (data) => {
        this.loading = false;
        this.success = true;
        console.log('✅ Finca creada exitosamente:', data);
        
        // Redirigir a la gestión de fincas después de 2 segundos
        setTimeout(() => {
          console.log('🔄 Redirigiendo a /gestion-fincas');
          this.router.navigate(['/gestion-fincas']);
        }, 2000);
      },
      error: (err) => {
        console.error('❌ Error al crear finca:', err);
        console.error('📄 Detalles completos del error:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          error: err.error,
          url: err.url,
          headers: err.headers
        });
        
        // Si hay mensaje de error del backend, mostrarlo
        if (err.error?.message) {
          console.error('💬 Mensaje del backend:', err.error.message);
        }
        
        // Si hay errores de validación, mostrarlos
        if (err.error?.errors) {
          console.error('🔍 Errores de validación:', err.error.errors);
        }
        
        // Mejorar mensaje de error
        let errorMsg = 'Error al crear la finca. Por favor, intenta de nuevo.';
        
        if (err.status === 422) {
          errorMsg = 'Datos inválidos. Verifica que todos los campos estén correctos.';
          if (err.error?.errors) {
            const errores = Object.values(err.error.errors).flat();
            errorMsg = errores.join(', ');
          } else if (err.error?.message) {
            errorMsg = err.error.message;
          }
        } else if (err.status === 404) {
          errorMsg = 'El propietario seleccionado no existe. Por favor, selecciona otro.';
          this.busquedaPropietario = '';
          this.propietarioSeleccionado = null;
          this.mostrarListaPropietarios = false;
        } else if (err.status === 500) {
          errorMsg = 'Error del servidor. Revisa que el backend esté funcionando y los logs de Laravel para más detalles.';
          if (err.error?.message) {
            errorMsg += ' Error: ' + err.error.message;
          }
        } else if (err.status === 0) {
          errorMsg = 'No se puede conectar con el servidor. Verifica que el backend Laravel esté corriendo en http://localhost:8000';
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        }
        
        this.error = errorMsg;
        this.loading = false;
      }
    });
  }

  resetForm(): void {
    this.finca = {
      id_propietario: 0,
      nombre: '',
      ubicacion: '',
      extension: 0,
      descripcion: '',
      estado: 'activo',
      imagen: ''
    };
    this.error = null;
    this.success = false;
  }
}