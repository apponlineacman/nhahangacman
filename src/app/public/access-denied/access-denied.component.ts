import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-access-denied',
  imports: [],
  templateUrl: './access-denied.component.html',
})
export class AccessDeniedComponent {
  constructor(private location: Location) { }

  goBack() {
    this.location.back();
  }
}
