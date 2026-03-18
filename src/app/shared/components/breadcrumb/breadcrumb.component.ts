import { Component, Input } from '@angular/core';
import { BreadcrumbComponent } from '@hello_nam/ui-sdk';
@Component({
  selector: 'app-breadcrumb',
  imports: [BreadcrumbComponent],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.css'
})
export class BreadcrumbComponent_ {
  @Input() title:string = "";
  @Input() icon:string = "";
  @Input() totalData:string = "";
}
