import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmSelectLevelComponent } from './am-select-level.component';

describe('AmSelectLevelComponent', () => {
  let component: AmSelectLevelComponent;
  let fixture: ComponentFixture<AmSelectLevelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AmSelectLevelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AmSelectLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
