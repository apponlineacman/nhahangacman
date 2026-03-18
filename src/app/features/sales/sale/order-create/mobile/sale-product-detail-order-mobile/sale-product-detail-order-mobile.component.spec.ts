import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleProductDetailOrderMobileComponent } from './sale-product-detail-order-mobile.component';

describe('SaleProductDetailOrderMobileComponent', () => {
  let component: SaleProductDetailOrderMobileComponent;
  let fixture: ComponentFixture<SaleProductDetailOrderMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleProductDetailOrderMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleProductDetailOrderMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
