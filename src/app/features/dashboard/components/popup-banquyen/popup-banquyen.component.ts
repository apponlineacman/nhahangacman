import { AsyncPipe, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { CusStorageManager } from 'app/core/services/storage.service';
import { UnitStore } from 'app/core/stores/unit.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-popup-banquyen',
  imports: [AmDialogComponent, NgIf, AsyncPipe],
  templateUrl: './popup-banquyen.component.html',
  styleUrl: './popup-banquyen.component.css'
})
export class PopupBanquyenComponent {
  @Input() isVisible: boolean = false;
  dialogStyle = {
    width: '50rem'
  }
  @Output() onClose = new EventEmitter<void>();
  banquyenData: any;
  dataVm$: Observable<any>;

  constructor(private unitStore: UnitStore) {
    this.dataVm$ = this.unitStore.dataUnitVm$;

    var dataBanquyen = CusStorageManager.getFromSessionStorage("banquyen");
    if (dataBanquyen != null && dataBanquyen != undefined) {
      this.banquyenData = dataBanquyen;
    }
  }


  onHide(event: any) {
    this.onClose.emit(event);
  }


}
