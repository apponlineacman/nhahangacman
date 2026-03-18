import { NgIf, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { AmSelectComponent } from '@hello_nam/ui-sdk';

@Component({
  selector: 'app-am-select-level',
  imports: [AmSelectComponent,NgStyle,NgIf],
  templateUrl: './am-select-level.component.html',
  styleUrl: './am-select-level.component.css'
})
export class AmSelectLevelComponent {
 @Input() options: any[] = [];
  @Input() optionLabel: string = '';
  @Input() size: 'small' | 'large' = 'small';
  @Input() classNames: string = '';
  @Input() modelValue: any = ''
  @Input() placeholder: any;
  @Input() isFilter: boolean = false;
  @Input() filterBy: string = '';
  @Output() onChange = new EventEmitter<string>();
  @Output() onClick = new EventEmitter<string>();

  ngOnChanges(changes: SimpleChanges): void {
    // if (changes['modelValue']) {
    //   const newItem = changes['modelValue'].currentValue;
    //   // this.modelValue = newItem;
    // }
  }


  selectChangeValue(event: any) {
    this.onChange.emit(event);
  }

  handleClick() {
    this.onClick.emit();
  }

  loadData($event:any){
    // console.log($event, ' $event');
  }
}
