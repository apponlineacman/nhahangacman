import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsBillComponent } from './tabs-bill.component';

describe('TabsBillComponent', () => {
  let component: TabsBillComponent;
  let fixture: ComponentFixture<TabsBillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsBillComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabsBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
