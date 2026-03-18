import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderDetailMobileComponent } from './order-detail-mobile.component';

describe('OrderDetailMobileComponent', () => {
  let component: OrderDetailMobileComponent;
  let fixture: ComponentFixture<OrderDetailMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetailMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDetailMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
