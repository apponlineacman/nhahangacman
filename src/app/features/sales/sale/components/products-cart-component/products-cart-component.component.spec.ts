import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsCartComponentComponent } from './products-cart-component.component';

describe('ProductsCartComponentComponent', () => {
  let component: ProductsCartComponentComponent;
  let fixture: ComponentFixture<ProductsCartComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductsCartComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductsCartComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
