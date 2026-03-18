import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-card-tab-pane',
  imports: [],
  templateUrl: './card-tab-pane.component.html',
})
export class CardTabPaneComponent implements OnInit {
  @Input() cartId!: string;
  @Output() onSelect = new EventEmitter<void>(); // Tạo sự kiện tùy chỉnh

  constructor() {

  }

  ngOnInit(): void {
  }

  handleSelect() {
    
    this.onSelect.emit(); // Phát sự kiện
  }
}
