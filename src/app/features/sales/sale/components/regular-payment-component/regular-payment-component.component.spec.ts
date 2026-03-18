import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegularPaymentComponentComponent } from './regular-payment-component.component';

describe('RegularPaymentComponentComponent', () => {
  let component: RegularPaymentComponentComponent;
  let fixture: ComponentFixture<RegularPaymentComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegularPaymentComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegularPaymentComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
