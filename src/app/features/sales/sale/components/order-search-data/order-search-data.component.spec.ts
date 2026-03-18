import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderSearchDataComponent } from './order-search-data.component';

describe('OrderSearchDataComponent', () => {
  let component: OrderSearchDataComponent;
  let fixture: ComponentFixture<OrderSearchDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderSearchDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderSearchDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
