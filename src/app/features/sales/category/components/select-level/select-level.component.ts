import { AsyncPipe, NgIf, NgStyle } from '@angular/common';
import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { focusNext } from '@shared/utils/utils';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { SelectModule } from 'primeng/select';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-select-level',
  imports: [SelectModule, NgIf, NgStyle, ReactiveFormsModule, FormsModule, AsyncPipe],
  templateUrl: './select-level.component.html',
  styleUrl: './select-level.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectLevelComponent),
      multi: true
    }
  ]
})
export class SelectLevelComponent implements ControlValueAccessor {
  value: any = '';
  disabled = false;
  dataKeyGaimVm$: Observable<any>;

  @Input() options: any[] = [];
  @Input() isDisabled: any;
  @Input() isProduct: any;

  // Callback functions
  public onChange = (value: any) => { };
  public onTouched = () => { };

  writeValue(value: any): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleChange(event: any) {
    this.value = event.value;
    this.onChange(this.value);
    this.onTouched();
  }

  focusNext(event: any) {
    focusNext(event);
  }

  loadData($event: any) {

  }

  constructor(private keygaimStore: KeygaimStore) {
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
  }
}
