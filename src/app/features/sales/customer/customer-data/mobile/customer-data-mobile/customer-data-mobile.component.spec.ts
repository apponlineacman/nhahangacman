import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerDataMobileComponent } from './customer-data-mobile.component';

describe('CustomerDataMobileComponent', () => {
  let component: CustomerDataMobileComponent;
  let fixture: ComponentFixture<CustomerDataMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerDataMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerDataMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
