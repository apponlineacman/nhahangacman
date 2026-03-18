import { AsyncPipe, NgIf } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Output, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { InputNumberModule } from 'primeng/inputnumber';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-pop-component',
  imports: [AmSelectComponent, InputNumberModule, FormsModule, ReactiveFormsModule, NgIf, AsyncPipe],
  templateUrl: './popup-component.component.html',
  styleUrl: './popup-component.component.css',
})
export class PopUpComponent implements AfterViewInit {
  @ViewChild('menuRef') popoverElRef!: ElementRef;
  @Output() onSelect = new EventEmitter<any>();

  item: any;
  saleRate: any = 0;
  salePrice: any;
  selected: string = '';
  errorMessage: string = ""
  featureList: any = [
    { id: 1, name: 'HH, dịch vụ', value: 1 },
    { id: 2, name: 'Khuyến mãi', value: 2 },
    { id: 3, name: 'Chiết khấu', value: 3 },
    { id: 4, name: 'Ghi chú', value: 4 },
    // { id: 5, name: '6- Ghi chú (gõ tiền)', value: 6 },
  ]
  selectedTinhChat: any = this.featureList[0];
  dropdownVisible = false;
  selectedDropDown: any = this.featureList[0];
  isHideSalePrice: boolean = false;
  dataKeyGaimVm$: Observable<any>;

  constructor(
    private createOrderStore: CreateOrderStore,
    private cdr: ChangeDetectorRef,
    private keygaimStore: KeygaimStore,

  ) {
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
  }

  // khi ma state o  cha change ma muon con nhan input bat dc change do thi dung ngonchange
  // ngOnChanges(changes: SimpleChanges): void {
  //   console.log(changes['selectedDropDown'], ' SELECTED DROPDOWN');

  //   if (changes['selectedDropDown']) {
  //     const newItem = changes['selectedDropDown'].currentValue;
  //     console.log(newItem, ' new item á');

  //     this.selectedDropDown = newItem;
  //   }
  // }

  toggleDropdown() {
    this.dropdownVisible = !this.dropdownVisible;


  }

  onChangeTinhChat($event: any, item: any) {
    console.log('popup $event:', $event);
    console.log('popup $event.value:', $event?.value);
    console.log(item, '  item');

    this.isHideSalePrice = false;
    if ($event?.value != 1) {
      this.isHideSalePrice = true;
      //update again saleprice and rate to 0 to the item
      let req = {
        product: item,
        TIEN_GGIA: 0,
        TILE_GGIA: 0
      }
      this.createOrderStore.changeSalePrice(req);
      this.saleRate = 0;
      this.salePrice = 0;

    }

    this.createOrderStore.setFeature({ product: item, value: $event.value });
    this.onSelect.emit({ item: item, value: $event.value });

    if ($event.value == 4 || $event.value == 6) {
      this.createOrderStore.editModeProductName(item.UUID);
    } else {
      this.createOrderStore.editModeProductName("");
    }
  }

  changeProductName($event: any, item: any) {
    this.createOrderStore.setProductName({ product: item, value: $event });
  }

  showNoteInput(item: any) {
    if (item.note == "" || item.note == undefined || item.note == null) {
      this.createOrderStore.showNote(item);
    }
  }

  showEditProductName(item: any) {
    this.createOrderStore.editModeProductName(item.UUID);
  }

  getSelectedTinhChat(item: any) {
    if (item == undefined) {
      return;
    }

    const data = this.featureList.find((data1: any) => {
      return data1.value == item.tinhChat;
    });

    return data;
  }


  togglePopover(event: MouseEvent, itemClicked: any) {
    this.isHideSalePrice = false;
    const triggerEl = (event.target as HTMLElement).closest('[appCustomPopoverAnchor]');

    const rect = triggerEl?.getBoundingClientRect();

    const popoverEl = this.popoverElRef.nativeElement;

    if (!popoverEl.classList.contains('opacity-0')) {
      popoverEl.classList.add('opacity-0', 'pointer-events-none','hidden');
      popoverEl.style.transform = 'translateY(-10px)';

      if (itemClicked.ID != this.item.ID) {
        setTimeout(() => {
          this.setPopupPosition(popoverEl, itemClicked, rect);
        }, 0);
      }
      return;
    }

    this.setPopupPosition(popoverEl, itemClicked, rect);
  }

  setPopupPosition(popoverEl: any, itemClicked: any, rect: any) {
    (this.popoverElRef.nativeElement.parentElement as HTMLElement).style.pointerEvents = 'auto';
    popoverEl.classList.remove('opacity-0', 'pointer-events-none', 'hidden');

    this.item = itemClicked;

    this.selectedDropDown = { ...this.getSelectedTinhChat(itemClicked) };
    this.saleRate = this.item.TILE_GGIA ?? 0;
    this.salePrice = Math.round(this.item.THANH_TIEN * this.saleRate / 100);


    const left = rect!.left - popoverEl.offsetWidth + 10;

    popoverEl.offsetHeight;

    requestAnimationFrame(() => {
      popoverEl.style.position = 'fixed';
      popoverEl.style.top = `${rect!.bottom + 1}px`;
      popoverEl.style.left = `${left}px`;
      popoverEl.style.background = '#fff';
      popoverEl.style.padding = '7px';
      popoverEl.style.borderRadius = '8px';
      popoverEl.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
      popoverEl.style.zIndex = '9999';
      popoverEl.style.minWidth = '180px';
      popoverEl.style.transform = 'translateY(10px)';
    });
  }

  handleSalePrice($event: any, item: any, type: string) {
    let req = {

    }

    if (type == 'amount') {
      //money
      this.salePrice = $event;
      this.saleRate = Math.round($event * 100 / item?.THANH_TIEN);

      if (this.saleRate > 100) {
        this.saleRate = 100;
        return;
      }

      req = {
        product: item,
        TIEN_GGIA: this.salePrice,
        TILE_GGIA: this.saleRate
      }

    } else if (type == "percent") {
      //percent
      if (!this.validateSaleRate($event)) {
        return;
      }
      this.salePrice = item?.THANH_TIEN * $event / 100;

      req = {
        product: item,
        TIEN_GGIA: this.salePrice,
        TILE_GGIA: $event
      }
    }


    this.createOrderStore.changeSalePrice(req);

  }

  validateSaleRate(value: number): boolean {
    this.errorMessage = '';

    if (value == null || isNaN(value)) {
      this.errorMessage = 'Giá trị không hợp lệ.';
      return false;
    } else if (value < 0 || value > 100) {
      this.errorMessage = 'Giá trị phải nằm trong khoảng 0 - 100.';
      return false;
    } else {
      this.errorMessage = '';
      return true;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.popoverElRef != undefined) {
      const clickedInside = this.popoverElRef.nativeElement.contains(event.target);
      const triggerEl = (event.target as HTMLElement).closest('[appCustomPopoverAnchor]');
      const popoverEl = this.popoverElRef.nativeElement;

      if (!clickedInside && !triggerEl) {
        popoverEl.classList.add('opacity-0', 'pointer-events-none','hidden');
        popoverEl.removeAttribute('style');

        (this.popoverElRef.nativeElement.parentElement as HTMLElement).style.pointerEvents = '';
      }
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {

    });
  }
}
