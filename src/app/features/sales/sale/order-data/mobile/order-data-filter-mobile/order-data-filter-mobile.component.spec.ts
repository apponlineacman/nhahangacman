import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderDataFilterMobileComponent } from './order-data-filter-mobile.component';

describe('OrderDataFilterMobileComponent', () => {
  let component: OrderDataFilterMobileComponent;
  let fixture: ComponentFixture<OrderDataFilterMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDataFilterMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDataFilterMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
