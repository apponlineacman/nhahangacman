import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalePaymentMobileComponent } from './sale-payment-mobile.component';

describe('SalePaymentMobileComponent', () => {
  let component: SalePaymentMobileComponent;
  let fixture: ComponentFixture<SalePaymentMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalePaymentMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalePaymentMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
