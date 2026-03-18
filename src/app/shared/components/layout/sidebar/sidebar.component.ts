import { Component, Input, OnInit } from '@angular/core';
import { NavBarComponent } from "./components/nav-bar/nav-bar.component";
import { MenuItem } from './components/menuitem';
import { LayoutStore } from '../../../../core/stores/layout.store';
import { Observable } from 'rxjs';
import { AsyncPipe, NgClass, NgIf } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  imports: [NavBarComponent, NgIf, AsyncPipe, NgClass],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent implements OnInit {
  layoutVm$!: Observable<any>;

  @Input() items!: Array<MenuItem>;

  constructor(private readonly layout: LayoutStore) {
  }

  ngOnInit(): void {
    this.layoutVm$ = this.layout.layoutVm$;
  }

  doMenuClick(event: Event): void {
    this.layout.menuClick();
  }

  collapseSidebar(event: Event) {
    this.layout.toggleMenuKeepIcon(this.isDesktop())
    event.preventDefault();
  }
  isDesktop(): boolean {
    return window.innerWidth >= 991;
  }

  hover(isHover: boolean) {
    this.layout.setHover(isHover);
  }
}
