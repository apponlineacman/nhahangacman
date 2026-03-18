import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDataMobileComponent } from './product-data-mobile.component';

describe('ProductDataMobileComponent', () => {
  let component: ProductDataMobileComponent;
  let fixture: ComponentFixture<ProductDataMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDataMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDataMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
