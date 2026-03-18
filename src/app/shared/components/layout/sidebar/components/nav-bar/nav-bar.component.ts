import { Component, Input, OnInit } from '@angular/core';
import { NavItemComponent } from "../nav-item/nav-item.component";
import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { MenuItem } from '../menuitem';
import { Router } from '@angular/router';
import { LayoutStore } from 'app/core/stores/layout.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-nav-bar',
  imports: [NavItemComponent, NgFor,NgIf,AsyncPipe,NgClass],
  templateUrl: './nav-bar.component.html',
})
export class NavBarComponent implements OnInit {
  @Input() data!: Array<MenuItem>;
  activeDropdownId: Array<string> | null | undefined = [];
  activeMenuItem: string | null | undefined = null;
  idActive: string = "";
    layoutVm$!: Observable<any>;
  
  constructor(private router: Router,private readonly layout: LayoutStore) {
    this.layoutVm$ = this.layout.layoutVm$;

  }

  ngOnInit(): void {
    this.findActiveDropdown();
  }

  private findActiveDropdown(): any {
    let data = [];
    for (let i = 0; i < this.data.length; i++) {
      const currentItem = this.data[i];
      const { result } = this.getCurrentRoute(currentItem);
      if (this.idActive != "") {
        data = result;
        break;
      }
    }

    if (this.idActive != null) {
      this.activeDropdownId = [];
      this.activeDropdownId = data;
      this.activeMenuItem = this.idActive;
      return;
    }
  }

  getCurrentRoute(data: any): any {
    let result: any = [];

    const dat = data.childrenLi;
    for (let i = 0; i < dat.length; i++) {
      result = [];
      const { data } = this.get(dat[i], result);
      if (this.idActive != "") {
        result = data;
        break;
      }
    }
    return { result };
  }

  get(item: any, data: any) {
    if (!data.includes(item.id)) {
      data.push(item.id);
    }

    //NÀY LÀ TRƯỜNGH HỢP NẾU MÀ ROUTER KHONG CÓ DROPDOWN NHÉ THÌ SO SÁNH LẤY RA LUÔN 
    const isExactMatch = item.route && this.router.isActive(item.route, {
      paths: 'exact',
      queryParams: 'ignored',
      fragment: 'exact',
      matrixParams: 'ignored'
    });

    if (isExactMatch == true) {
      this.idActive = item.id;
    }

    //TRƯỜNG HỢP NẾU MÀ ITEM CÓ CHILDREN VÀO TẬN SẤU BÊN TRONG KIỂM TRA
    //XEM CÓ TRUNG ROUTER HIỆN TẠI KHONG VÀ MỖI LẦN VÀO SÂU THÌ LƯU LẠI CẤP VÀO ĐỂ PHỤC VỤ CHO VỀ SAU NHA
    let element = item?.childrenLi;
    for (let j = 0; j < element.length; j++) {
      const child = element[j];

      const isExactMatch = child.route && this.router.isActive(child.route, {
        paths: 'exact',
        queryParams: 'ignored',
        fragment: 'ignored',
        matrixParams: 'ignored'
      });

      // Nếu có children thì tiếp tục đệ quy
      if (child.childrenLi?.length > 0) {
        data.push(child.id);
        this.get(child, data);
        break;
      }

      // Nếu match thì return luôn
      if (isExactMatch) {
        this.idActive = child.id;
        break;
      };

    }
    return { data };
  }

  handleDropdown(item: any) {
    if (item.childrenLi != undefined && item.childrenLi.length > 0) {

      if (this.activeDropdownId?.includes(item.id) == false) {
        this.activeDropdownId.push(item.id);
      } else {
        this.activeDropdownId = this.activeDropdownId?.filter(item1 => item1 != item.id);
      }

      this.activeMenuItem = null;
    } else {

      var isStartWidth = "";

      const isChild = this.activeDropdownId!.some((child: any) => {
        isStartWidth = child;
        return item.id.startsWith(child)
      });

      if (item.isDropDown == false && !isChild) {
        this.activeDropdownId = [];
      }

      if (isChild && item.isDropDown == false) {
        this.activeDropdownId = this.activeDropdownId?.filter(item => item == isStartWidth);
      }

      this.activeDropdownId!.push(item.id);

      if (this.activeMenuItem != item.id) {
        this.activeMenuItem = item.id;
      }
    }

  }

  trackById(index: number, item: { id?: string; title?: string }) {
    return item.id; 
  }
}
