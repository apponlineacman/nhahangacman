import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintTemplatePopupComponent } from './print-template-popup.component';

describe('PrintTemplatePopupComponent', () => {
  let component: PrintTemplatePopupComponent;
  let fixture: ComponentFixture<PrintTemplatePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrintTemplatePopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrintTemplatePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
