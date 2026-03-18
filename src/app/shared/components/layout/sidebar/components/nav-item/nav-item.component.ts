import {
  ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit,
  Output
} from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from '../menuitem';
import { DropdownService } from 'app/core/services/components/select.service';
import { CssVarPipe } from 'app/core/pipes/css-var-pipe.pipe';
import { NavItemInnerComponent } from "../nav-item-inner/nav-item-inner.component";
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-nav-item',
  templateUrl: './nav-item.component.html',
  imports: [  NavItemInnerComponent,NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  
})
export class NavItemComponent implements OnInit {
  @Input() menuItem!: MenuItem;
  @Input() idActive!: Array<string> | null | undefined;
  @Input() idMenuItemActive!: string | null | undefined;
  @Output() toggle = new EventEmitter<void>();

  constructor(private router: Router, private dropdownService: DropdownService) {

  }

  ngOnInit(): void {
  }

  onToggle(item: any) {
    this.toggle.emit(item);
  }

  trackById(index: number, item: { id: string }): string {
    return item.id;
  }

}
