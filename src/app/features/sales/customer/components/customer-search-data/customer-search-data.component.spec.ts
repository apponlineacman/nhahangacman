import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSearchDataComponent } from './customer-search-data.component';

describe('CustomerSearchDataComponent', () => {
  let component: CustomerSearchDataComponent;
  let fixture: ComponentFixture<CustomerSearchDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerSearchDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerSearchDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
