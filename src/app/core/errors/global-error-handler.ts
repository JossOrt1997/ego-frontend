import { ErrorHandler, Injectable, Injector, NgZone } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {

  // Usamos Injector para evitar errores de dependencia circular al inicio
  constructor(private injector: Injector, private zone: NgZone) {}

  handleError(error: any): void {
    const toastService = this.injector.get(ToastService);

    // Extraemos el mensaje real del error
    const message = error.message || error.toString();
    const stack = error.stack || '';

    console.error('🔥 Error Global Detectado:', error);

    // Ejecutamos dentro de NgZone para asegurar que Angular actualice la UI (el Toast)
    this.zone.run(() => {
      // Filtramos errores de conexión (ya los maneja el interceptor/servicios)
      if (!message.includes('Http failure')) {
        toastService.error(`Error inesperado: ${message.substring(0, 60)}...`);
      }
    });
  }
}
