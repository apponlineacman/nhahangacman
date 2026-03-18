import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavItemInnerComponent } from './nav-item-inner.component';

describe('NavItemInnerComponent', () => {
  let component: NavItemInnerComponent;
  let fixture: ComponentFixture<NavItemInnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavItemInnerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavItemInnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
