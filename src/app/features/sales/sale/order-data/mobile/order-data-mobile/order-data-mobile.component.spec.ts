import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderDataMobileComponent } from './order-data-mobile.component';

describe('OrderDataMobileComponent', () => {
  let component: OrderDataMobileComponent;
  let fixture: ComponentFixture<OrderDataMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDataMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDataMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
