import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Li } from '../menuitem';
import { animate, style, transition, trigger } from '@angular/animations';
import { LayoutStore } from 'app/core/stores/layout.store';


@Component({
  selector: 'app-nav-item-inner',
  imports: [NgClass, NgFor, NgIf, RouterLink],
  templateUrl: './nav-item-inner.component.html',
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ])
  ]
})
export class NavItemInnerComponent {
  @Input() menuItem: Array<Li> | undefined;
  @Input() idActive!: Array<string> | null | undefined;
  @Input() idMenuItemActive!: string | null | undefined;
  @Output() toggle = new EventEmitter<void>();

  isShow:boolean = false;


  constructor(private layoutStore:LayoutStore){

  }

  onToggle(item: any) {
    this.toggle.emit(item);
  }

  trackById(index: number, item: { id: string }): string {
    return item.id;
  }

  includesVersionPrefix(old: any, current: any) {
    if (current == null) {
      return false;
    }
    return current.startsWith(old + '.');
  }

  handleClick() {
    // this.isShow = true;
    this.layoutStore.setFieldStore({key: "isShowPopUp", data: true});
  }
}
