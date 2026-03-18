import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductCardOrderMobileComponent } from './product-card-order-mobile.component';

describe('ProductCardOrderMobileComponent', () => {
  let component: ProductCardOrderMobileComponent;
  let fixture: ComponentFixture<ProductCardOrderMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardOrderMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductCardOrderMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
