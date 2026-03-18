import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardTabsComponentComponent } from './card-tabs-component.component';

describe('CardTabsComponentComponent', () => {
  let component: CardTabsComponentComponent;
  let fixture: ComponentFixture<CardTabsComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardTabsComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardTabsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
