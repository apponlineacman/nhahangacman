import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreadcrumbComponent_ } from './breadcrumb.component';

describe('BreadcrumbComponent_', () => {
  let component: BreadcrumbComponent_;
  let fixture: ComponentFixture<BreadcrumbComponent_>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent_]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BreadcrumbComponent_);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
