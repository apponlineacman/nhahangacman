import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleSearchCustomerMobileComponent } from './sale-search-customer-mobile.component';

describe('SaleSearchCustomerMobileComponent', () => {
  let component: SaleSearchCustomerMobileComponent;
  let fixture: ComponentFixture<SaleSearchCustomerMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleSearchCustomerMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleSearchCustomerMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
