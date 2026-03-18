import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AmButtonComponent } from '@hello_nam/ui-sdk';

@Component({
  selector: 'app-header-section',
  imports: [ButtonModule,RouterLink,AmButtonComponent],
  templateUrl: './header-section.component.html',
  styleUrl: './header-section.component.css'
})
export class HeaderSectionComponent {
  @Input() title!:string;
  @Input() content!:string;
  @Input() routerLink!:string;



  click() {
    window.open('https://www.youtube.com/@ACMANNgheketoanchuyennghiep', '_blank');
  }
}
