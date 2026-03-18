import { Component, Input } from '@angular/core';
import { AmButtonComponent } from '@shared/components/button/am-button/am-button.component';

@Component({
  selector: 'app-header-section',
  imports: [AmButtonComponent],
  templateUrl: './header-section.component.html',
  styleUrl: './header-section.component.css'
})
export class HeaderSectionComponent {
  @Input() title!:string;
  @Input() content!: string;
}
