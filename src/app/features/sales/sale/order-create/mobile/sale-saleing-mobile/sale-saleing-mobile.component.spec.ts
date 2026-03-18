import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleSaleingMobileComponent } from './sale-saleing-mobile.component';

describe('SaleSaleingMobileComponent', () => {
  let component: SaleSaleingMobileComponent;
  let fixture: ComponentFixture<SaleSaleingMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleSaleingMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleSaleingMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
