import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleHdotherOrderComponent } from './sale-hdother-order.component';

describe('SaleHdotherOrderComponent', () => {
  let component: SaleHdotherOrderComponent;
  let fixture: ComponentFixture<SaleHdotherOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleHdotherOrderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleHdotherOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
