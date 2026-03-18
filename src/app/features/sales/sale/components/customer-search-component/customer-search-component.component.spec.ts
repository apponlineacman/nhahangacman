import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSearchComponentComponent } from './customer-search-component.component';

describe('CustomerSearchComponentComponent', () => {
  let component: CustomerSearchComponentComponent;
  let fixture: ComponentFixture<CustomerSearchComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerSearchComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerSearchComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
