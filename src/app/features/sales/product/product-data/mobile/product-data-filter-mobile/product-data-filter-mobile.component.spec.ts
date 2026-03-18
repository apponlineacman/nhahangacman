import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDataFilterMobileComponent } from './product-data-filter-mobile.component';

describe('ProductDataFilterMobileComponent', () => {
  let component: ProductDataFilterMobileComponent;
  let fixture: ComponentFixture<ProductDataFilterMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDataFilterMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDataFilterMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
