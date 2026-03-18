import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterGiaocaComponent } from './filter-giaoca.component';

describe('FilterGiaocaComponent', () => {
  let component: FilterGiaocaComponent;
  let fixture: ComponentFixture<FilterGiaocaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterGiaocaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterGiaocaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
