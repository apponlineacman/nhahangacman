import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupBanquyenComponent } from './popup-banquyen.component';

describe('PopupBanquyenComponent', () => {
  let component: PopupBanquyenComponent;
  let fixture: ComponentFixture<PopupBanquyenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopupBanquyenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopupBanquyenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
