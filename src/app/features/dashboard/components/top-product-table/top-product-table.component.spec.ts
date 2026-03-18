import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopProductTableComponent } from './top-product-table.component';

describe('TopProductTableComponent', () => {
  let component: TopProductTableComponent;
  let fixture: ComponentFixture<TopProductTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopProductTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopProductTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
