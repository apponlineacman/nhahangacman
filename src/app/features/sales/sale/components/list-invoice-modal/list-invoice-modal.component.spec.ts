import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListInvoiceModalComponent } from './list-invoice-modal.component';

describe('ListInvoiceModalComponent', () => {
  let component: ListInvoiceModalComponent;
  let fixture: ComponentFixture<ListInvoiceModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListInvoiceModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListInvoiceModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
