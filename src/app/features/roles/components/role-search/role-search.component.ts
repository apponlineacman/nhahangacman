import { Component, DestroyRef, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { InputIconModule } from 'primeng/inputicon';

@Component({
  selector: 'app-role-search',
  imports: [AmButtonComponent, InputIconModule, AmInputComponent],
  templateUrl: './role-search.component.html',
  styleUrl: './role-search.component.css'
})
export class RoleSearchComponent {
  isVisible: boolean = false;
  private destroy = inject(DestroyRef);



  searchForm: FormGroup;
  searchText: any = '';

  @Output() oFilter: EventEmitter<never> = new EventEmitter<never>();

  constructor(
    private fb: FormBuilder,
  ) {
    this.searchForm = this.fb.group({
      keySearch: ['', Validators.maxLength(1000)],
    });

  }

  ngOnInit(): void {


  }

  doFilter() {
    let searchText = this.searchText;

    const request: any = {
      searchText: searchText,
    }


    this.oFilter.emit(request);
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
  }

  removeFilter() {
    this.searchText = "";
    let searchText = this.searchText;

    const request: any = {
      searchText: searchText,
    }


    this.oFilter.emit(request);
  }

  onHide($event: any) {
    this.isVisible = $event;
  }
}
