import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerPopupMobileComponent } from './customer-popup-mobile.component';

describe('CustomerPopupMobileComponent', () => {
  let component: CustomerPopupMobileComponent;
  let fixture: ComponentFixture<CustomerPopupMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerPopupMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerPopupMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
