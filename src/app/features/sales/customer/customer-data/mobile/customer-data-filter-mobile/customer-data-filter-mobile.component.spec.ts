import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerDataFilterMobileComponent } from './customer-data-filter-mobile.component';

describe('CustomerDataFilterMobileComponent', () => {
  let component: CustomerDataFilterMobileComponent;
  let fixture: ComponentFixture<CustomerDataFilterMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerDataFilterMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerDataFilterMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
