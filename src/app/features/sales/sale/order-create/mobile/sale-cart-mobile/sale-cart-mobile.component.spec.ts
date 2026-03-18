import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleCartMobileComponent } from './sale-cart-mobile.component';

describe('SaleCartMobileComponent', () => {
  let component: SaleCartMobileComponent;
  let fixture: ComponentFixture<SaleCartMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleCartMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleCartMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
