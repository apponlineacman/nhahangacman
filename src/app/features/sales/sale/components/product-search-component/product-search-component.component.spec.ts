import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductSearchComponentComponent } from './product-search-component.component';

describe('ProductSearchComponentComponent', () => {
  let component: ProductSearchComponentComponent;
  let fixture: ComponentFixture<ProductSearchComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductSearchComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductSearchComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
