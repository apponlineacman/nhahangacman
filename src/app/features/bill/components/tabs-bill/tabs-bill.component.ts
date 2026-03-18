import { NgClass, NgFor } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AmButtonComponent } from '@hello_nam/ui-sdk';

@Component({
  selector: 'app-tabs-bill',
  imports: [
    NgFor,
    NgClass,
    AmButtonComponent
  ],
  templateUrl: './tabs-bill.component.html',
  styleUrl: './tabs-bill.component.scss'
})
export class TabsBillComponent {

  @Input() type: string = '';

  tabs = [
    { id: 1, Name: 'Hóa đơn', type: 'BH' },
    // { id: 2, Name: 'Trả hàng', selected: false },
    // { id: 3, Name: 'Nhập hàng', selected: false },
  ]


  handleSelectTab(tab: any) {

  }
  
  click() {
    window.open('https://www.youtube.com/@ACMANNgheketoanchuyennghiep', '_blank');
  }
}
