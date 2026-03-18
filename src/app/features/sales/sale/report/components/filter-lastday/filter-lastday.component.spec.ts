import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterLastdayComponent } from './filter-lastday.component';

describe('FilterLastdayComponent', () => {
  let component: FilterLastdayComponent;
  let fixture: ComponentFixture<FilterLastdayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterLastdayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterLastdayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
