import { DatePipe, NgClass, NgFor, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault, NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AmCheckboxComponent, AmTableComponent, TableConfig } from '@hello_nam/ui-sdk';
import { TinhChatProduct } from 'app/core/constant/constant';
import { PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { AuthService } from 'app/core/services/api/auth.service';
import { OrderStore } from 'app/core/stores/sale.store';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-table',
  imports: [
    TableModule,
    NgIf,
    NgClass,
    NgFor,
    NgSwitch,
    NgSwitchCase,
    DatePipe,
    NgSwitchDefault,
    AmCheckboxComponent,
    NgTemplateOutlet,
    FormatCurrencyPipe,
    AmTableComponent
],
  templateUrl: './am-table.component.html',
  styleUrl: './am-table.component.css'
})
export class AmTableComponent_ implements OnInit {
  constructor(private authService: AuthService, private router: Router, private orderStore:OrderStore) {
  }

  @Input() actionBtn!:TemplateRef<any>;
  @Input() soHdFn!:TemplateRef<any>;
  @Input() data: any[] = [];
  @Input() selectedItems: any[] = [];
  @Input() tableConfig: TableConfig = {};
  @Input() id: string = "";
  @Input() fnTemplate!: TemplateRef<any>;

  defaultConfig: TableConfig = {
    scrollable: true,
    showGridlines: true,
    rowHover: true,
    isCheckbox: true,
    isShowIcon: false,
    tableStyle: {
      'min-width': '50rem',
      'table-layout': 'fixed',
      'overflow': 'hidden'
    },
    isSortIconColumn: false,
    isCaption: false,
    selectMode: 'multiple'
  };

  @Output() onSelectRow: EventEmitter<any> = new EventEmitter<any>();
  selectedSelection: any;
  ngOnInit(): void {
    this.tableConfig = {
      ...this.defaultConfig,
      ...this.tableConfig,
      tableStyle: {
        ...this.defaultConfig.tableStyle,
        ...(this.tableConfig.tableStyle || {})
      }
    };
  }


  getEntries(obj: any): [string, any][] {
    return Object.entries(obj);
  }

  onSelectionChange($event: any) {
    this.onSelectRow.emit(this.selectedItems);
  }
  //customer.customerName
  //item.custom.customerName = item[customer][customerName]
  getDeepValue(obj: any, key: any) {
    const keyString = key.split(".");
    const data = keyString.reduce((acc: any, key: any) => acc?.[key], obj);


    if (key == "SO_HD") {
      return this.appendPadZero(data);
    }

    return data;
  }

  getQdData(obj: any, key: any, keyQd: any) {
    if (key == "DV_TINH") {
      return obj[keyQd];
    } else if (key == "SO_LUONG") {
      return obj[keyQd];
    }
    return "";
  }

  getTTHd(obj: any, key: any) {
    const value = obj[key];
    if (value == 0) {
      return "HĐ gốc"
    } else if (value == "3") {
      return "HĐ thay thế"
    } else if (value == "4") {
      return "HĐ điều chỉnh"
    } else if (value == "8") {
      return "HĐ bị điều chỉnh";
    } else if (value == "8") {
      return "HĐ bị thanh thế";
    } else {
      return ""
    }
  }

  isSelected(order: any) {
    const _id = this.id;
    return this.selectedItems?.some(o => o[_id] === order[_id]);
  }

  getTinhChat(obj: any, key: any) {
    const data = this.getDeepValue(obj, key);
    return TinhChatProduct.data.find(item => item.value == data)?.name;
  }

  appendPadZero(data: string) {
    return data?.padStart(8, "0");
  }


  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }

 
}

