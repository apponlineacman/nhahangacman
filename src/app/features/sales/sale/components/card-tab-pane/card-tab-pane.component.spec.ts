import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardTabPaneComponent } from './card-tab-pane.component';

describe('CardTabPaneComponent', () => {
  let component: CardTabPaneComponent;
  let fixture: ComponentFixture<CardTabPaneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardTabPaneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardTabPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
