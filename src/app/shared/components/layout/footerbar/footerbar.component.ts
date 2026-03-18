import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/services/api/auth.service';
import { LayoutStore } from 'app/core/stores/layout.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-footerbar',
  imports: [NgIf, AsyncPipe, NgClass],
  templateUrl: './footerbar.component.html',
  styleUrl: './footerbar.component.css'
})
export class FooterbarComponent {
  layoutVm$!: Observable<any>;
  expiredDate: any;
  leftDay: any;
  currentRouter: any;
  isMobile= window.innerWidth<=768;

  constructor(private readonly layout: LayoutStore, private readonly authService: AuthService,private router:Router) {
    this.layoutVm$ = this.layout.layoutVm$;

    this.expiredDate = this.authService.getExpireDateFromToken();
    this.expiredDate = this.expiredDate.split(' ')[0];
    this.countLeftDay(this.expiredDate);
    this.currentRouter = this.router.url;
  }

  countLeftDay(date: any) {
    // Ngày đầu vào
    const endDateStr = date;

    // Tách ngày/tháng/năm
    const [day, month, year] = endDateStr.split('/').map(Number);

    // Tạo Date object (chú ý: tháng trong JS từ 0 -> 11)
    const endDate: any = new Date(year, month - 1, day);

    // Ngày hôm nay
    const today: any = new Date();

    today.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    // Tính số ngày còn lại
    const diffTime = endDate - today; // mili giây 
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    this.leftDay = diffDays;

  }

}
