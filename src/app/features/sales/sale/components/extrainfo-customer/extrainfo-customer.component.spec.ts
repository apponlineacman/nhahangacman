import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtrainfoCustomerComponent } from './extrainfo-customer.component';

describe('ExtrainfoCustomerComponent', () => {
  let component: ExtrainfoCustomerComponent;
  let fixture: ComponentFixture<ExtrainfoCustomerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExtrainfoCustomerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtrainfoCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
