import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalSearchMstComponent } from './modal-search-mst.component';

describe('ModalSearchMstComponent', () => {
  let component: ModalSearchMstComponent;
  let fixture: ComponentFixture<ModalSearchMstComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalSearchMstComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalSearchMstComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
