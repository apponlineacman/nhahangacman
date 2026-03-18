import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleSearchProductMobileComponent } from './sale-search-product-mobile.component';

describe('SaleSearchProductMobileComponent', () => {
  let component: SaleSearchProductMobileComponent;
  let fixture: ComponentFixture<SaleSearchProductMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleSearchProductMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleSearchProductMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
