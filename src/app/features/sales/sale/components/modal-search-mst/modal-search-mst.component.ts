import { AsyncPipe, NgIf } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmButtonComponent } from '@shared/components/button/am-button/am-button.component';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmTextareaComponent } from '@hello_nam/ui-sdk';
import { HddtStore } from 'app/core/stores/hddt.store';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-modal-search-mst',
  imports: [AmDialogComponent, AmButtonComponent, AmTextareaComponent, AsyncPipe, NgIf, IconFieldModule, AmInputComponent, InputIconModule],
  templateUrl: './modal-search-mst.component.html',
  styleUrl: './modal-search-mst.component.css'
})
export class ModalSearchMstComponent {
  @Input() isVisibleV1: boolean = false;
  mst: string = "";
  companyName: string = "";
  companyAddress: string = "";
  trangThai: string = "";

  dataVmHddt$: Observable<any>;
  titleSearching: string = "Tìm tên công ty theo MST từ trang TCT";
  dialogStyleModal2 = {
    width: '30rem'
  }
  error: string = "";
  @Output() onClose = new EventEmitter<void>();

  constructor(
    private hddtStore: HddtStore
  ) {
    this.dataVmHddt$ = this.hddtStore.dataHddtVm$;
  }

  openModal(isOpen: boolean) {
    this.isVisibleV1 = isOpen;
  }

  close(value: any) {
    this.error = "";
    this.onClose.emit(value)
  }

  onSearch() {
    //thực hiện gọi api lấy data
    if (!this.mst || this.mst.trim() === "") {
      this.error = "Bạn chưa nhập MST";
      return;
    }

    this.hddtStore.getDetail(this.mst);



    this.hddtStore.info$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item != null && item?.mst == null) {
        this.error = "Không có dữ liệu"
      }
     
      if (item?.mst != null) {
         this.error = "";
        this.companyAddress = item.dctsdchi;
        this.companyName = item.tennnt;
        this.trangThai = item?.tthai == "00" ? "Hoạt động" : ""
      }
    })
  }

  onChangeMst($event: any) {
    this.mst = $event;
  }

  save(data: any) {

    if (!this.mst || this.mst.trim() === "") {
      this.error = "Bạn chưa nhập MST";
      return;
    }

    if (this.companyAddress == "" || this.companyName == "") {
      this.error = "Không có dữ liệu"
      return;
    }

    if (data != "" || data != undefined || data != null) {
      this.hddtStore.setIsSave(true)
    }

    this.mst = "";
    this.companyAddress = "";
    this.companyName = ""
    this.trangThai = "";
    this.close(false);
  }


}
