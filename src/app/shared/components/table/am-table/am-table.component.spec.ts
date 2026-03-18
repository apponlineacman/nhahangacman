import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmTableComponent_ } from './am-table.component';

describe('AmTableComponent_', () => {
  let component: AmTableComponent_;
  let fixture: ComponentFixture<AmTableComponent_>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AmTableComponent_]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AmTableComponent_);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
