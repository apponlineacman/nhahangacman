import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerCategoryModalComponent } from './customer-category-modal.component';

describe('CustomerCategoryModalComponent', () => {
  let component: CustomerCategoryModalComponent;
  let fixture: ComponentFixture<CustomerCategoryModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerCategoryModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerCategoryModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
