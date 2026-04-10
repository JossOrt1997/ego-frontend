import { AbstractControl, ValidationErrors } from '@angular/forms';

export class CustomValidators {

  // Validador de RFC (México)
  static rfc(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const pattern = /^([A-ZÑ&]{3,4}) ?(?:- ?)?(\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])) ?(?:- ?)?([A-Z\d]{2})([A\d])$/;
    const valid = pattern.test(value.toUpperCase());

    return valid ? null : { invalidRfc: true };
  }

  // Contraseña Fuerte
  static strongPassword(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumeric = /[0-9]/.test(value);
    const minLength = value.length >= 8;

    const valid = hasUpper && hasLower && hasNumeric && minLength;

    return valid ? null : { weakPassword: true };
  }
}
