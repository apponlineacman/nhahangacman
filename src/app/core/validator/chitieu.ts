import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidator {
  static validDays(allowedDays: number[] = [28, 29, 30, 31]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value === null || control.value === undefined || control.value === '') {
        return null; 
      }

      const value = Number(control.value);
      return allowedDays.includes(value) ? null : { invalidChitieu: true };
    };
  }
}
