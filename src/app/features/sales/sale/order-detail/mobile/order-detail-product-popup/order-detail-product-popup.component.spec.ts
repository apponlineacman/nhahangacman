import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderDetailProductPopupComponent } from './order-detail-product-popup.component';

describe('OrderDetailProductPopupComponent', () => {
  let component: OrderDetailProductPopupComponent;
  let fixture: ComponentFixture<OrderDetailProductPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetailProductPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDetailProductPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
