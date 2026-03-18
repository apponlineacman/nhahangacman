import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductSearchDataComponent } from './product-search-data.component';

describe('ProductSearchDataComponent', () => {
  let component: ProductSearchDataComponent;
  let fixture: ComponentFixture<ProductSearchDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductSearchDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductSearchDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
